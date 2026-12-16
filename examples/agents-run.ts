import { Agent, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// A local stand-in for a model: it answers these three requests in order, then nothing else.
// To call a provider instead, remove this server, the lines that read `model.requests`, and the
// `assertConsumed()` and `close()` calls at the end, then pass a real model id and key below.
const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "get_order", input: { orderId: 1042 } }] },
    { text: "Order 1042 shipped on 3 March and should arrive on 6 March." },
    { text: "You asked about order 1042." },
  ],
});

const getOrder = Tool.create({
  name: "get_order",
  description: "Look up an order by its number.",
  inputSchema: z.object({ orderId: z.number() }),
  handler: async ({ orderId }) => JSON.stringify({ orderId, status: "shipped", shippedOn: "3 March" }),
});

const agent = await Agent.create({
  apiKey: "test", // the scripted server accepts any key
  model: model.model,
  name: "support",
  systemPrompt: "You answer questions about orders. Be brief.",
  tools: [getOrder],
});

// One turn: the model calls the tool, reads the result, then answers.
const run = await agent.send("Where is order 1042?");
console.log("status while running:", run.status);
const result = await run.wait();
console.log("status:", result.status);
console.log("reply: ", result.result);
console.log("tokens:", result.usage?.totalTokens, "in", result.usage?.requests?.length, "model requests");

for (const turn of await run.conversation()) {
  if (turn.type !== "agentConversationTurn") continue;
  for (const step of turn.turn.steps) {
    if (step.type === "toolCall") console.log("tool call:  ", step.message.name, JSON.stringify(step.message.args));
    if (step.type === "toolResult") console.log("tool result:", JSON.stringify(step.message.result));
  }
}

// A second send on the same agent continues the same conversation.
const followUp = await (await agent.send("Which order did I ask about?")).wait();
console.log("follow-up:", followUp.result);
const lastRequest = model.requests.at(-1);
console.log("messages sent with the follow-up:", lastRequest?.messages.map((m) => m.role).join(", "));

await agent.dispose();
model.assertConsumed();
await model.close();
