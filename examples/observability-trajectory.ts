// Needs: an OpenAI API key in OPENAI_API_KEY
import { Agent, Tool, toShareGptTrajectory, type SDKMessage } from "loopzero-sdk";
import { z } from "zod";

const apiKey = process.env.OPENAI_API_KEY;
const model = { id: "openai/gpt-4o-mini" };

// 1. A batch: one trajectory per prompt. A batch item has no messages, so each row is human then gpt.
const results = await Agent.batch(
  ["What is the capital of France? Answer in one word.", "What is 2 + 2? Answer with the number only."],
  { apiKey, model, concurrency: 1 },
);
const expected = ["Paris", "4"];
for (const item of results) {
  const status = item.ok ? item.result.status : "rejected";
  const trajectory = toShareGptTrajectory(item, { model: model.id });
  const turns = trajectory?.conversations ?? [];
  console.log(`batch #${item.index} ok=${item.ok} status=${status}`);
  console.log("  turns:", turns.map((t) => t.from).join(" -> "));
  console.log("  human turn is the prompt:", turns[0]?.value === item.prompt);
  console.log(`  gpt turn mentions ${expected[item.index]}:`, turns[1]?.value.includes(expected[item.index]!) ?? false);
  console.log("  completed:", trajectory?.completed, "| usage keys:", Object.keys(trajectory?.usage ?? {}).join(", "));
  console.log("  metadata.model is the id you passed:", trajectory?.metadata?.model === model.id);
}

// 2. One run with a tool call: pass the messages of run.stream() to keep the tool turn.
const getTime = Tool.create({
  name: "get_time",
  description: "The current time in a city.",
  inputSchema: z.object({ city: z.string() }),
  handler: async ({ city }) => `12:00 in ${city}`,
});
const agent = await Agent.create({ apiKey, model, tools: [getTime] });
const prompt = "Use get_time to find the time in Paris, then tell me.";
const startedAt = Date.now();
const run = await agent.send(prompt);
const messages: SDKMessage[] = [];
for await (const message of run.stream()) messages.push(message);
const result = await run.wait();
await agent.dispose();

const trajectory = toShareGptTrajectory(
  { ok: true, index: 0, prompt, result, durationMs: Date.now() - startedAt },
  { messages },
);
const turns = trajectory?.conversations ?? [];
const toolTurn = turns.find((t) => t.from === "tool");
console.log("\nsingle run:", result.status);
console.log("  first turn:", turns[0]?.from, "| last turn:", turns.at(-1)?.from, "| has a tool turn:", toolTurn !== undefined);
console.log("  tool turn value keys:", Object.keys(JSON.parse(toolTurn?.value ?? "{}")).join(", "));
console.log("  tool turn stdout starts with 12:00 in:", JSON.parse(toolTurn?.value ?? "{}").stdout?.startsWith("12:00 in") ?? false);
console.log("  any gpt turn has tool_calls:", turns.some((t) => t.tool_calls !== undefined));
