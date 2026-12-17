// Needs: an OpenRouter API key in OPENROUTER_API_KEY
import { Agent } from "loopzero-sdk";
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

const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY, // a provider key is not read from the environment on its own
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You are a support agent. Use the tools for every request.",
  tools,
});

const result = await (await agent.send("Where is order A-1001? Also refund 40 EUR on it.")).wait();
console.log("agent status:", result.status);
console.log("reply is text:", typeof result.result === "string" && result.result.length > 0);

// The tool calls ran the workflows. The refund run waits in the workflow's store.
const lookups = await lookup.listRuns();
console.log("lookup_order runs left in the store:", lookups.length);
const waiting = (await refund.listRuns()).filter((r) => r.status === "suspended");
console.log("refund runs waiting:", waiting.length, "at", waiting[0]?.currentStepId);

// Your code, not the model, decides the approval. The model may also skip the refund tool.
const pending = waiting[0];
if (pending === undefined) {
  console.log("no refund run to approve: the model did not call start_refund");
} else {
  const approved = await Workflow.resume({ runId: pending.runId, workflow: refund, payload: { approved: true } });
  console.log("after approval:", approved.status, approved.output);
}

await agent.dispose();
