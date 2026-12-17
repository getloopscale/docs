import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, listMemoryFacts, setDiagnosticsSink } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

const messages = [
  "Remember: the deploy command is 'make ship'.",
  "Remember (project): staging runs on st-1",
  "remember (Feedback): answer in metric units",
  "Remember this durable preference: tabs over spaces",
  "Please remember: the office is in Porto",
  "Remember that the staging host is st-1.",
  "Remember (team): standups are at 9",
];

// Scripted model: one fixed reply per message, so the example runs offline. Which messages store a fact
// does not depend on the model: the SDK decides it from the message before the model runs.
const model = await startScriptedModelServer({ steps: messages.map(() => ({ text: "OK." })) });

// Without a sink, the NOTHING WAS STORED warnings go to stderr. Collect them here to print below.
const diagnostics: string[] = [];
setDiagnosticsSink((line) => diagnostics.push(line.trim()));

const cwd = await mkdtemp(join(tmpdir(), "loopzero-memory-")); // the store goes to <cwd>/.loopzero/memory
const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  local: { cwd, sessionDir: join(cwd, ".sessions") }, // transcripts stay in the temp folder
  memory: { enabled: true },
});

for (const message of messages) {
  const before = (await listMemoryFacts(cwd)).length;
  diagnostics.length = 0;
  await (await agent.send(message)).wait();
  const facts = await listMemoryFacts(cwd);
  const stored = facts.length > before ? facts[facts.length - 1]! : undefined;
  if (stored) {
    const kind = /^\s*type: (\w+)$/m.exec(await readFile(join(stored.root, stored.id), "utf8"))?.[1] ?? "none";
    console.log(`${JSON.stringify(message)}\n  stored ${JSON.stringify(stored.text)} in ${stored.id}, kind ${kind}`);
  } else {
    const warned = diagnostics.some((d) => d.includes("NOTHING WAS STORED"));
    console.log(`${JSON.stringify(message)}\n  nothing stored${warned ? ", NOTHING WAS STORED diagnostic" : ""}`);
  }
}

await agent.dispose();
model.assertConsumed();
await model.close();
setDiagnosticsSink(undefined);
