import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Agent, listMemoryFacts } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A local model with two scripted replies, so the example runs offline
// and we can print exactly what the SDK sent it.
const model = await startScriptedModelServer({
  steps: [{ text: "Noted." }, { text: "make ship" }],
});

const cwd = process.cwd(); // the store goes to ./.loopzero/memory
const createAgent = () =>
  Agent.create({
    apiKey: "test",
    model: model.model,
    local: { cwd },
    memory: { enabled: true },
  });

// Agent 1: a message that starts with "Remember:" stores a fact before the model runs.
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
console.log("\nSystem prompt of the second agent:");
console.log(String(request?.messages.find((m) => m.role === "system")?.content));
const tools = (request?.tools ?? []) as { function: { name: string } }[];
console.log("\nTools:", tools.map((t) => t.function.name).join(", "));
console.log("Answer:", result.result);

model.assertConsumed();
await model.close();
