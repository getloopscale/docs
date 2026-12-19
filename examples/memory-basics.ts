// Needs: an OpenAI API key in OPENAI_API_KEY
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, listMemoryFacts, setDiagnosticsSink } from "loopzero-sdk";

const messages = [
  "Remember: the deploy command is 'make ship'.",
  "Remember (project): staging runs on st-1",
  "remember (Feedback): answer in metric units",
  "Remember this durable preference: tabs over spaces",
  "Please remember: the office is in Porto",
  "Remember that the staging host is st-1.",
  "Remember (team): standups are at 9",
];

// Without a sink, the NOTHING WAS STORED warnings go to stderr. Collect them here to print below.
const diagnostics: string[] = [];
setDiagnosticsSink((line) => diagnostics.push(line.trim()));

const cwd = await mkdtemp(join(tmpdir(), "loopzero-memory-"));
process.env.LOOPZERO_STATE_DIR = join(cwd, ".state"); // keeps the store in <cwd>/.state/memory, not ~/.loopzero
const createAgent = () =>
  Agent.create({
    apiKey: process.env.OPENAI_API_KEY,
    model: "openai/gpt-4o-mini",
    local: { cwd, sessionDir: join(cwd, ".sessions") }, // JSONL session transcripts go to <cwd>/.sessions
    memory: { enabled: true },
  });

// Agent 1: the SDK decides from each message, before the model runs, whether it stores a fact.
const first = await createAgent();
const statuses = new Set<string>();
for (const message of messages) {
  const before = (await listMemoryFacts(cwd)).length;
  diagnostics.length = 0;
  const run = await (await first.send(message)).wait();
  statuses.add(run.status);
  if (run.error) console.log("Error:", run.error.code, run.error.message);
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
console.log("Agent 1:", [...statuses].join(", "));
await first.dispose();
setDiagnosticsSink(undefined);

// Agent 2: a new agent with an empty conversation. The stored facts are recalled into its prompt.
const second = await createAgent();
const t2 = await (await second.send("What is the deploy command? Answer with just the command.")).wait();
console.log("Agent 2:", t2.status);
if (t2.error) console.log("Error:", t2.error.code, t2.error.message);
console.log("Recalled:", t2.result);
await second.dispose();
