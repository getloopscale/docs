import { Scorers } from "loopzero-sdk/eval";

// The judge is a model you name, with its own key. apiKey is required by the type; an empty string
// falls back to LOOPZERO_API_KEY. openai-chatgpt/gpt-6-luna signs in with the stored ChatGPT login.
const judge = { model: { id: "openai-chatgpt/gpt-6-luna" }, apiKey: process.env.JUDGE_API_KEY ?? "" };
// A judge that fails also scores 0, with a diagnostic reason such as "judge_parse_failed".
// Only a score of 0 can be a failure. A 0 with a reason of that form is still ambiguous: the judge's
// own reason could have the same text.
const judgeFailed = ({ score, reason }: { score: number; reason?: string }) =>
  score === 0 && /^(judge_parse_failed|judge_score_not_finite)$|^(judge_run_failed|judge_threw): /.test(reason ?? "");

// With an expected value on the row, the judge also sees it as the reference answer.
const correct = Scorers.llmJudge({
  ...judge,
  criteria: "The answer names the same city as the reference.",
});
const strict = Scorers.llmJudge({
  ...judge,
  criteria: "The answer names the same city as the reference.",
  rubric: "discrete", // 1 when the judge's number is at least 0.5, else 0
});

for (const answer of ["The capital of France is Paris.", "It is Lyon."]) {
  // Two separate judge calls: each one can fail on its own, so check each reason.
  const continuous = await correct.score(answer, "Paris");
  const discrete = await strict.score(answer, "Paris");
  console.log(JSON.stringify(answer));
  for (const [label, result] of [["continuous", continuous], ["discrete", discrete]] as const) {
    if (judgeFailed(result)) {
      console.log(`  ${label}: judge failed (${result.reason}), score ignored`);
    } else if (label === "continuous") {
      console.log(`  continuous: score between 0 and 1: ${result.score >= 0 && result.score <= 1}, passes 0.5: ${result.score >= 0.5}`);
    } else {
      console.log(`  discrete:   score=${result.score}`);
    }
  }
}
