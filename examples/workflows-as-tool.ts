import { Agent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { Workflow, fn, workflowAsTool } from "loopzero-sdk/workflow";
import { z } from "zod";

// Two workflows: one completes, one stops for a manager's approval.
const lookup = Workflow.create({ name: "lookup-order" })
  .then(fn("find", (input: { orderId: string }) => ({ orderId: input.orderId, status: "shipped" })))
  .commit();

const refund = Workflow.create({ name: "refund" })
  .then(fn("draft", (input: { orderId: string; amount: number }) => input))
  .suspend({ id: "manager-ok", decision: "approved" })
  .then(fn("pay", (r: { orderId: string; amount: number }) => `refunded ${r.amount} on ${r.orderId}`))
  .commit();

const tools = [
  workflowAsTool(lookup, {
    name: "lookup_order",
    description: "Look up the shipping status of an order.",
    inputSchema: z.object({ orderId: z.string() }),
  }),
  workflowAsTool(refund, {
    name: "start_refund",
    description: "Start a refund. A manager must approve it before money moves.",
    inputSchema: z.object({ orderId: z.string(), amount: z.number().positive() }),
    reportSuspended: true, // a paused run returns its run ID instead of an error
  }),
];

// A local model that calls both tools in one turn, then answers.
const model = await startScriptedModelServer({
  steps: [
    {
      toolCalls: [
        { name: "lookup_order", input: { orderId: "A-1001" } },
        { name: "start_refund", input: { orderId: "A-1001", amount: 40 } },
      ],
    },
    { text: "Your order shipped. The refund is waiting for a manager." },
  ],
});
const agent = await Agent.create({ apiKey: "test", model: model.model, tools });

const result = await (await agent.send("Where is order A-1001? Also refund 40 EUR.")).wait();
console.log("reply:", result.result);

// What each tool returned to the model.
const toolMessages = model.requests[1]?.messages.filter((m) => m.role === "tool") ?? [];
const [lookupResult, refundResult] = toolMessages.map((m) => String(m.content));
console.log("lookup_order ->", lookupResult);
const report = JSON.parse(refundResult!) as { status: string; runId: string; stepId: string };
console.log("start_refund ->", report.status, "at", report.stepId);

// Your code, not the model, decides the approval.
const approved = await Workflow.resume({ runId: report.runId, workflow: refund, payload: { approved: true } });
console.log("after approval:", approved.output);

model.assertConsumed();
await agent.dispose();
await model.close();
