import { Eval, EvalThresholdError, Scorers, assertEval } from "loopzero-sdk/eval";

// Calls openai-chatgpt/gpt-6-luna through the stored ChatGPT login (no key). It prints scores, not
// the model's words, which change from run to run.
// No system prompt: the model answers in full sentences, so the two scorers disagree.
const evaluation = Eval.create({
  name: "capitals-and-sums",
  dataset: [
    { input: "What is the capital of France? Answer in a full sentence.", expected: "Paris" },
    { input: "What is 2 + 2? Answer in a full sentence and write the result as a digit.", expected: "4" },
    // A wrong expectation, on purpose, so one row fails on both scorers.
    { input: "What is the capital of Italy? Answer in a full sentence.", expected: "Milan" },
  ],
  scorers: [Scorers.containsExpected(), Scorers.exactMatch()],
  agent: { model: { id: "openai-chatgpt/gpt-6-luna" } }, // a fresh agent for every row
});

const run = await evaluation.run();

for (const row of run.rows) {
  const scores = row.scores.map((s) => `${s.name}=${s.score}${s.reason ? ` (${s.reason})` : ""}`);
  console.log(`row ${row.index} (${String(row.expected)}): ${scores.join(", ")}`);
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
