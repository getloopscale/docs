import { Workflow, fn } from "loopzero-sdk/workflow";

type Doc = { title: string; words: number };

const report = Workflow.create({ name: "docs-report" })
  .then(fn("load", (_input: unknown): Doc[] => [
    { title: "Intro", words: 320 },
    { title: "Setup", words: 1250 },
    { title: "FAQ", words: 80 },
  ]))
  // foreach maps one step over the array output of an earlier top-level step.
  .foreach("load", fn("measure", (doc: Doc) => ({ ...doc, minutes: Math.ceil(doc.words / 200) })), {
    id: "per-doc",
    concurrency: 2,
  })
  // parallel gives the same input to each branch and outputs one value per branch, in order.
  .parallel(
    [
      [fn("total", (docs: Array<Doc & { minutes: number }>) => docs.reduce((sum, d) => sum + d.minutes, 0))],
      [fn("longest", (docs: Array<Doc & { minutes: number }>) => docs.toSorted((a, b) => b.words - a.words)[0]!.title)],
    ],
    { id: "stats" },
  )
  // branch runs the steps of the first predicate that returns true, or the fallback.
  .branch(
    [[(stats) => (stats as [number, string])[0] > 5, [fn("long", (s) => `long read (${(s as [number, string])[0]} min)`)]]],
    { id: "size", fallback: [fn("short", () => "short read")] },
  )
  .commit();

const run = await report.run(undefined);
console.log("status:", run.status);
for (const step of run.stepResults) console.log(`  ${step.stepId.padEnd(8)} ${JSON.stringify(step.output)}`);

// dowhile repeats a step while the condition returns true, at most maxIterations times.
const backoff = Workflow.create({ name: "backoff" })
  .dowhile(fn("double", (ms: number) => ms * 2), (ms, iteration) => (ms as number) < 1000 && iteration < 10, {
    id: "grow",
  })
  .commit();
const grown = await backoff.run(100);
console.log("\ndowhile:", grown.output, "after", grown.stepResults[0]?.attempts, "iterations");

// A condition that never turns false fails the run once maxIterations is reached.
const stuck = await Workflow.create({ name: "stuck" })
  .dowhile(fn("noop", (x: number) => x), () => true, { id: "spin", maxIterations: 3 })
  .commit()
  .run(0);
console.log("dowhile:", stuck.status, "-", stuck.error?.name);
