// Needs: an OpenRouter API key in OPENROUTER_API_KEY
import { Agent } from "loopzero-sdk";
import { Workflow, fn, workflowAsTool } from "loopzero-sdk/workflow";
import { z } from "zod";

// The spec type workflowAsTool expects. Typing the schemas with it keeps this file compiling even
// when your project's zod and the SDK's zod are two different versions.
type ToolSchema = Parameters<typeof workflowAsTool>[1]["inputSchema"];

// Two workflows: one completes, one stops until this program resumes it with an approval.
const lookup = Workflow.create({ name: "lookup-order" })
  .then(fn("find", (input: { orderId: string }) => ({ orderId: input.orderId, status: "shipped" })))
  .commit();

const refund = Workflow.create({ name: "refund" })
  .then(fn("draft", (input: { orderId: string; amount: number }) => input))
  .suspend({ id: "manager-ok", decision: "approved" })
  .then(fn("pay", (r: { orderId: string; amount: number }) => `refunded ${r.amount} on ${r.orderId}`))
  .commit();

const startRefund = workflowAsTool(refund, {
  name: "start_refund",
  description: "Start a refund. It waits for approval before the pay step runs.",
  inputSchema: z.object({ orderId: z.string(), amount: z.number().positive() }) as unknown as ToolSchema,
  reportSuspended: true, // a paused run returns its run ID instead of an error
});
// Count the model's calls, refused ones included: arguments the schema refuses start no run.
let refundCalls = 0;
const tools = [
  workflowAsTool(lookup, {
    name: "lookup_order",
    description: "Look up the shipping status of an order.",
    inputSchema: z.object({ orderId: z.string() }) as unknown as ToolSchema,
  }),
  { ...startRefund, handler: (input: Record<string, unknown>) => { refundCalls += 1; return startRefund.handler(input); } },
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

// The model may pass arguments the schema refuses, such as a negative amount: that call starts no
// run. Then this program starts the refund the user asked for through the same tool.
let pending: (typeof waiting)[number] | undefined = waiting[0];
if (pending === undefined && refundCalls > 0) {
  console.log("start_refund was called", refundCalls, "time(s) and no run waits: starting the requested refund");
  await startRefund.handler({ orderId: "A-1001", amount: 40 });
  pending = (await refund.listRuns()).find((r) => r.status === "suspended");
}

// Your code, not the model, decides the approval. The SDK checks only { approved: boolean },
// so checking who approves is up to you. The model may also skip the refund tool.
if (pending === undefined) {
  console.log("no refund run to approve: the model did not call start_refund");
} else {
  const approved = await Workflow.resume({ runId: pending.runId, workflow: refund, payload: { approved: true } });
  console.log("after approval:", approved.status, approved.output);
}

await agent.dispose();
