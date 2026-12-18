import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Workflow, fn } from "loopzero-sdk/workflow";

// A new directory for each run, so no snapshot from an earlier run is listed.
const dir = mkdtempSync(join(tmpdir(), "workflows-durable-"));

let warehouseUp = false;

// durability: "step" stores a checkpoint after every top-level step.
// keepHistory keeps all of them, so history() and rerunFrom() can use them.
const order = Workflow.create({
  name: "order",
  persistence: { backend: "json", dir, durability: "step", keepHistory: true },
})
  .then(fn("price", (input: { qty: number }) => input.qty * 12))
  .then(fn("reserve", (total: number) => {
    if (!warehouseUp) throw new Error("warehouse API down");
    return { total, reservation: "R-7" };
  }))
  .then(fn("confirm", (r: { total: number; reservation: string }) => `order ${r.reservation}: ${r.total} EUR`))
  .commit();

// 1. The second step fails. The checkpoint after "price" stays in the store.
const first = await order.run({ qty: 3 });
console.log("run:", first.status, "-", first.error?.message);
console.log("stored:", (await order.listRuns()).map((r) => `${r.status} after ${r.currentStepId}`));

// 2. Fix the cause and continue the same run. "price" does not run again.
warehouseUp = true;
const resumed = await Workflow.resume({ runId: first.id, workflow: order });
console.log("resume:", resumed.status, "-", resumed.output);
console.log("steps:", resumed.stepResults.map((s) => `${s.stepId}=${s.status}`).join(" "));
console.log("stored after completion:", (await order.listRuns()).length);

// 3. The history outlives the run: one checkpoint per completed step.
const history = await order.history(first.id);
console.log("history:", history.map((h) => `${h.stepId}=${JSON.stringify(h.output)}`).join(" "));

// 4. Fork a new run from "confirm" with a different input. The original run is not changed.
const fork = await order.rerunFrom({ runId: first.id, stepId: "confirm", input: { total: 30, reservation: "R-8" } });
console.log("fork:", fork.status, "-", fork.output);
console.log("fork of:", fork.rerunOf?.stepId, fork.rerunOf?.runId === first.id);
