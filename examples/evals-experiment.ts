import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FileEvalStore, Scorers, runExperiment, saveDataset } from "loopzero-sdk/eval";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A fresh folder each time: a finished experiment id runs nothing when it is opened again.
const store = new FileEvalStore(mkdtempSync(join(tmpdir(), "eval-store-"))); // JSON files, one per dataset version and per row

const v1 = await saveDataset(store, "capitals", [
  { input: "Capital of France?", expected: "Paris" },
  { input: "Capital of Italy?", expected: "Rome" },
  { input: "Capital of Spain?", expected: "Madrid" },
]);
console.log(`dataset ${v1.dataset} v${v1.version}, ${v1.entries.length} entries`);

const model = await startScriptedModelServer({
  steps: [{ text: "Paris" }, { text: "Rome" }, { text: "Madrid" }],
});
const stop = new AbortController();
const options = {
  id: "capitals-2026-12-16",
  name: "capitals",
  store,
  dataset: { name: "capitals" },
  scorers: [Scorers.exactMatch()],
  agent: { apiKey: "test", model: model.model },
  concurrency: 1,
  // Stop after the first row, as a crash or a Ctrl-C would.
  hooks: { afterRow: () => stop.abort() },
};

const first = await runExperiment({ ...options, signal: stop.signal });
console.log(`first run: complete=${first.complete}, rows=${first.rows.map((r) => r.output).join(", ")}`);

// The same id continues: the stored row is kept and only the missing ones run.
const second = await runExperiment({ ...options, hooks: {} });
console.log(`second run: complete=${second.complete}, rows=${second.rows.map((r) => r.output).join(", ")}`);
console.log(`meanScore=${second.aggregate.meanScore}, scorers=${second.scorers.map((s) => s.name).join(", ")}`);

const [latest] = await store.listExperiments({ dataset: "capitals" });
console.log(`stored: ${latest?.id} on v${latest?.datasetVersion}, finished=${latest?.endedAt !== undefined}`);

model.assertConsumed();
await model.close();
