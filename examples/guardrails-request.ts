import assert from "node:assert/strict";
import { Agent, Tool, type Processor, type RequestMessage } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

const lookup = Tool.create({
  name: "lookup_order",
  description: "Look up an order.",
  inputSchema: z.object({ id: z.number() }),
  handler: ({ id }) => `Order ${id}: shipped`,
});

// Scripted model: the test reads model.requests, the exact messages each call sent, and needs the
// same two tool calls on every run. Three sends; the third takes three model calls.
const model = await startScriptedModelServer({
  steps: [
    { text: "Hello." },
    { text: "Noted." },
    { toolCalls: [{ name: "lookup_order", input: { id: 1042 } }] },
    { toolCalls: [{ name: "lookup_order", input: { id: 1043 } }] },
    { text: "Orders 1042 and 1043 have shipped." },
  ],
});

// A user message that is not a tool result opens a turn.
const opensTurn = (m: RequestMessage) =>
  m.role === "user" && !m.content.some((part) => part.type === "tool_result");

// Keep at most `max` messages, cut where a turn opens. The current turn is always kept whole,
// even when it alone is longer than `max`, so the question and its tool results stay together.
function keepRecent(messages: readonly RequestMessage[], max: number): readonly RequestMessage[] {
  let start = -1;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (!opensTurn(messages[i]!)) continue;
    if (start !== -1 && messages.length - i > max) break;
    start = i;
  }
  return start === -1 ? messages : messages.slice(start);
}

const recentOnly: Processor = {
  id: "recent-only",
  processRequest: (ctx) => {
    const messages = keepRecent(ctx.messages, 3);
    console.log(`  processRequest saw ${ctx.messages.length} messages, sends ${messages.length}`);
    return { messages, system: "Answer in one sentence." };
  },
};

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  systemPrompt: "You are a support agent.",
  tools: [lookup],
  inputProcessors: [recentOnly],
});

for (const text of ["Hi", "I ordered last week", "Where are orders 1042 and 1043?"]) {
  console.log(`send "${text}"`);
  const result = await (await agent.send(text)).wait();
  console.log(`  reply: ${result.result}`);
}

const last = model.requests.at(-1);
console.log(`\nLast request: ${last?.messages.length} messages`);
console.log(`  system: ${JSON.stringify(last?.messages[0]?.content)}`);
console.log(`  roles:  ${last?.messages.map((m) => m.role).join(", ")}`);

// What a test would assert: the trimmed call starts at a user message and keeps every tool result.
assert.equal(last?.messages[1]?.role, "user");
assert.equal(last?.messages.filter((m) => m.role === "tool").length, 2);
model.assertConsumed();
console.log("all assertions passed");
await agent.dispose();
await model.close();
