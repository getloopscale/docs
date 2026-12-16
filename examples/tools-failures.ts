import { Agent, Tool, ToolError } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// Four tools that each fail in a different way.
const refund = Tool.create({
  name: "refund",
  description: "Refund an order.",
  inputSchema: z.object({ orderId: z.number().int() }),
  handler: ({ orderId }) => {
    if (orderId === 7) throw new ToolError("Order 7 was already refunded.");
    return `Refunded order ${orderId}.`;
  },
});
const lookup = Tool.create({
  name: "lookup",
  description: "Look up a customer.",
  inputSchema: z.object({ email: z.string() }),
  handler: () => {
    throw new Error("connect ECONNREFUSED 10.0.0.5:5432");
  },
});
const report = Tool.create({
  name: "report",
  description: "Build a slow report.",
  inputSchema: z.object({}),
  handler: () => new Promise<string>((resolve) => setTimeout(() => resolve("report ready"), 1_000)),
});
const deleteOrder = Tool.create({
  name: "delete_order",
  description: "Delete an order.",
  inputSchema: z.object({ orderId: z.number() }),
  handler: ({ orderId }) => `Deleted order ${orderId}.`,
});

// The model calls them all in one step, then answers.
const model = await startScriptedModelServer({
  steps: [
    {
      toolCalls: [
        { name: "refund", input: { orderId: "12" } }, // a numeric string: repaired to 12
        { name: "refund", input: { orderId: "twelve" } }, // cannot be repaired: fails validation
        { name: "refund", input: { orderId: 7 } }, // the handler throws ToolError
        { name: "lookup", input: { email: "ana@example.com" } }, // the handler throws an Error
        { name: "report", input: {} }, // slower than perToolTimeoutMs
        { name: "delete_order", input: { orderId: 3 } }, // left out of activeTools
        { name: "cancel_order", input: { orderId: 3 } }, // no such tool
      ],
    },
    { text: "Order 12 is refunded. The rest needs a person." },
  ],
});

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  tools: [refund, lookup, report, deleteOrder],
  onToolError: (e) => console.log(`onToolError  ${e.toolName}: ${e.error.name}`),
});

const result = await (
  await agent.send("Sort out the open orders.", {
    perToolTimeoutMs: 200,
    activeTools: ["refund", "lookup", "report"],
  })
).wait();

console.log(`\nstatus: ${result.status}`);
console.log("What the model received for each call:");
const calls = ["refund 12", "refund twelve", "refund 7", "lookup", "report", "delete_order", "cancel_order"];
const toolMessages = model.requests[1]?.messages.filter((m) => m.role === "tool") ?? [];
toolMessages.forEach((m, i) => {
  const text = String(m.content).replace(/\s+/g, " ");
  console.log(`  ${calls[i]?.padEnd(14)} ${text.length > 90 ? `${text.slice(0, 90)}…` : text}`);
});

model.assertConsumed();
await agent.dispose();
await model.close();
