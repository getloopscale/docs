import { Eval, EvalThresholdError, Scorers, assertEval } from "loopzero-sdk/eval";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A local stand-in for the model: it answers the three rows in order. No real model is called.
const model = await startScriptedModelServer({
  steps: [{ text: "Paris" }, { text: "The answer is 4." }, { text: "Madrid" }],
});

const evaluation = Eval.create({
  name: "capitals-and-sums",
  dataset: [
    { input: "What is the capital of France?", expected: "Paris" },
    { input: "What is 2 + 2?", expected: "4" },
    { input: "What is the capital of Italy?", expected: "Rome" },
  ],
  scorers: [Scorers.containsExpected(), Scorers.exactMatch()],
  agent: { apiKey: "test", model: model.model }, // a fresh agent for every row
  concurrency: 1, // one row at a time, so the scripted answers reach the rows in order
});

const run = await evaluation.run();

for (const row of run.rows) {
  const scores = row.scores.map((s) => `${s.name}=${s.score}${s.reason ? ` (${s.reason})` : ""}`);
  console.log(`row ${row.index}: ${JSON.stringify(row.output)} -> ${scores.join(", ")}`);
}

const { meanScore, passRatio, perScorer, totalRows, errorRows } = run.aggregate;
console.log("\nmeanScore:", meanScore.toFixed(2));
console.log("passRatio:", passRatio.toFixed(2));
console.log("perScorer:", Object.entries(perScorer).map(([n, s]) => `${n}=${s.mean.toFixed(2)}`).join(", "));
console.log("rows:", totalRows, "errors:", errorRows);

// The CI gate: throws with every threshold the run missed.
try {
  assertEval(run, { minMeanScore: 0.8, maxErrorRatio: 0, perScorer: { "contains-expected": 0.6 } });
} catch (error) {
  if (!(error instanceof EvalThresholdError)) throw error;
  console.log(`\n${error.code}: ${error.message}`);
}

model.assertConsumed();
await model.close();
