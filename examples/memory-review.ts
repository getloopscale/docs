import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, listMemoryFacts } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Scripted model: three fixed answers, so the run is offline and the example can print what the reviewer was sent:
// 1. the agent's reply, 2. the reviewer's save_memory call, 3. the reviewer's closing text.
const model = await startScriptedModelServer({
  steps: [
    { text: "Got it. I will answer in metric units from now on." },
    { toolCalls: [{ name: "save_memory", input: { fact: "The user prefers metric units." } }] },
    { text: "saved" },
  ],
});

const cwd = await mkdtemp(join(tmpdir(), "loopzero-review-"));
// The reviewer's run ignores local.sessionDir, so move all state with LOOPZERO_HOME:
// the store goes to <cwd>/.home/projects/<encoded cwd>/memory.
// LOOPZERO_STATE_DIR would win over LOOPZERO_HOME, so clear it first.
delete process.env.LOOPZERO_STATE_DIR;
process.env.LOOPZERO_HOME = join(cwd, ".home");
const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  local: { cwd },
  memory: { enabled: true, review: { after: "turn" } },
});

const result = await (await agent.send("I live in Lisbon, so please use kilometres and Celsius.")).wait();
console.log("Reply:", result.result);

// The review runs after wait() resolves. reviewsIdle() waits for the queue.
await agent.memory?.reviewsIdle?.();

const reviewer = model.requests[1];
console.log("\nThe reviewer's instructions:");
console.log(String(reviewer?.messages.find((m) => m.role === "system")?.content));
console.log("\nThe reviewer read:");
console.log(String(reviewer?.messages.find((m) => m.role === "user")?.content));
const tools = (reviewer?.tools ?? []) as { function: { name: string } }[];
console.log("\nIts tools:", tools.map((t) => t.function.name).join(", "));

console.log("\nStored facts:");
for (const fact of await listMemoryFacts(cwd)) console.log(`  ${fact.id}: ${fact.text}`);

model.assertConsumed();
await agent.dispose();
await model.close();
