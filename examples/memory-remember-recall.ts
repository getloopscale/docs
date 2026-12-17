import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, listMemoryFacts } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Scripted model: a local server with two fixed replies, so the run is offline and the example can print
// exactly what the SDK sent the model. A real model gets the same system prompt and tools.
const model = await startScriptedModelServer({
  steps: [{ text: "Noted." }, { text: "make ship" }],
});

const cwd = await mkdtemp(join(tmpdir(), "loopzero-memory-")); // the store goes to <cwd>/.loopzero/memory
const createAgent = () =>
  Agent.create({
    apiKey: "test",
    model: model.model,
    local: { cwd, sessionDir: join(cwd, ".sessions") }, // transcripts stay in the temp folder
    memory: { enabled: true },
  });

// Agent 1: a message that starts with "Remember" and a colon stores a fact before the model runs.
const first = await createAgent();
await (await first.send("Remember (project): the deploy command is 'make ship'.")).wait();
await first.dispose();

console.log("Stored:");
for (const fact of await listMemoryFacts(cwd)) console.log(`  ${fact.id}: ${fact.text}`);
console.log("\nMEMORY.md:");
console.log(await readFile(join(cwd, ".loopzero", "memory", "MEMORY.md"), "utf8"));

// Agent 2: a new agent with an empty conversation. The SDK recalls the fact into its prompt.
const second = await createAgent();
const result = await (await second.send("What is the deploy command?")).wait();
await second.dispose();

const request = model.requests[1];
console.log("\nSystem prompt of the second agent, memory part:");
const system = String(request?.messages.find((m) => m.role === "system")?.content);
console.log(system.slice(system.indexOf("The following is recalled memory"), system.indexOf("</memory>") + "</memory>".length));
const tools = (request?.tools ?? []) as { function: { name: string } }[];
console.log("\nMemory tools:", tools.map((t) => t.function.name).filter((n) => n.startsWith("memory_")).join(", "));
console.log("Answer:", result.result);

model.assertConsumed();
await model.close();
