import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Workflow, fn } from "loopzero-sdk/workflow";

// Snapshots go to JSON files, so a resume could happen in another process after a restart.
// A new directory for each run of this example, so earlier snapshots are not counted.
const dir = mkdtempSync(join(tmpdir(), "workflows-approval-"));
const persistence = { backend: "json" as const, dir };

function buildRefundFlow() {
  return Workflow.create({ name: "refund", persistence })
    .then(fn("draft", (input: { orderId: string; amount: number }) => ({ ...input, note: "Duplicate charge" })))
    // Pause here. Resume with { approved: true } or { approved: false }.
    .suspend({ id: "manager-ok", decision: "approved" })
    .then(fn("pay", (refund: { orderId: string; amount: number }) => `refunded ${refund.amount} on ${refund.orderId}`))
    .commit();
}

// Process 1: start the run. It stops at the approval step.
const refund = buildRefundFlow();
const started = await refund.run({ orderId: "A-1001", amount: 40 });
console.log("run 1:", started.status, "at", started.stepResults.at(-1)?.stepId);
console.log("waiting:", (await refund.listRuns()).map((r) => `${r.status} at ${r.currentStepId}`));

// Process 2 (later, after a restart): build the same workflow and resume by run ID.
const sameFlow = buildRefundFlow();
const approved = await Workflow.resume({ runId: started.id, workflow: sameFlow, payload: { approved: true } });
console.log("run 1:", approved.status, "->", approved.output);
console.log("decision:", JSON.stringify(approved.approval));
console.log("steps:", approved.stepResults.map((s) => `${s.stepId}=${s.status}`).join(" "));

// A snapshot is used once. A second resume of the same run ID throws.
try {
  await Workflow.resume({ runId: started.id, workflow: sameFlow, payload: { approved: true } });
} catch (error) {
  console.log("resume again:", (error as Error).name);
}

// A refusal ends the run as completed, with the value held before the approval step.
const second = await refund.run({ orderId: "A-1002", amount: 900 });
const refused = await Workflow.resume({ runId: second.id, workflow: refund, payload: { approved: false } });
console.log("run 2:", refused.status, "->", JSON.stringify(refused.output));
console.log("decision:", JSON.stringify(refused.approval));

// A payload that is not a decision throws, and the run stays suspended.
const third = await refund.run({ orderId: "A-1003", amount: 15 });
try {
  await Workflow.resume({ runId: third.id, workflow: refund, payload: "yes" });
} catch (error) {
  console.log("bad payload:", (error as Error).name);
}
console.log("still waiting:", (await refund.listRuns()).length);
