import { Agent, Tool, toShareGptTrajectory, type SDKMessage } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// A local model: two batch prompts (one answer, one HTTP 400), then one tool round. No real model is called.
const model = await startScriptedModelServer({
  steps: [
    { text: "Paris." },
    { error: { status: 400 } },
    { toolCalls: [{ name: "get_time", input: { city: "Paris" } }] },
    { text: "It is noon in Paris." },
  ],
});

// 1. A batch: one trajectory per prompt.
const results = await Agent.batch(["What is the capital of France?", "This one fails."], {
  apiKey: "test",
  model: model.model,
  concurrency: 1,
});
for (const item of results) {
  const status = item.ok ? item.result.status : "rejected";
  const trajectory = toShareGptTrajectory(item, { model: "my-model" });
  console.log(`batch #${item.index} ok=${item.ok} status=${status}`);
  console.log("  conversations:", JSON.stringify(trajectory?.conversations));
  console.log("  completed:", trajectory?.completed, "usage:", JSON.stringify(trajectory?.usage));
}

// 2. One run with a tool call: pass the messages of run.stream() to keep the tool turn.
const getTime = Tool.create({
  name: "get_time",
  description: "The current time in a city.",
  inputSchema: z.object({ city: z.string() }),
  handler: async ({ city }) => `12:00 in ${city}`,
});
const agent = await Agent.create({ apiKey: "test", model: model.model, tools: [getTime] });
const prompt = "What time is it in Paris?";
const startedAt = Date.now();
const run = await agent.send(prompt);
const messages: SDKMessage[] = [];
for await (const message of run.stream()) messages.push(message);
const result = await run.wait();

const trajectory = toShareGptTrajectory(
  { ok: true, index: 0, prompt, result, durationMs: Date.now() - startedAt },
  { messages },
);
console.log("\nsingle run:");
for (const entry of trajectory?.conversations ?? []) console.log(" ", JSON.stringify(entry));

await agent.dispose();
model.assertConsumed();
await model.close();
