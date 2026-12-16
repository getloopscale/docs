import { Scorers } from "loopzero-sdk/eval";
import { z } from "zod";

// Every built-in scorer is a factory. Call it, then call .score(output, expected) on the result.
// These ones are pure functions: no model, no network.
const checks = [
  ["exactMatch trims", Scorers.exactMatch(), "  Paris\n", "Paris"],
  ["exactMatch is case-sensitive", Scorers.exactMatch(), "paris", "Paris"],
  ["containsExpected ignores case", Scorers.containsExpected(), "It is PARIS.", "paris"],
  ["expected must be a string", Scorers.containsExpected(), "4", 4],
  ["regex reads only the output", Scorers.regex(/\b\d{4}\b/), "Released in 2026", undefined],
  ["levenshtein, continuous", Scorers.levenshtein(), "colour", "color"],
  ["levenshtein, threshold 0.9", Scorers.levenshtein({ threshold: 0.9 }), "colour", "color"],
  ["numericDiff, continuous", Scorers.numericDiff(), "42", 40],
  ["numericDiff, tolerance 0.5", Scorers.numericDiff({ tolerance: 0.5 }), " 3.2 ", "3"],
  ["numericDiff needs a bare number", Scorers.numericDiff(), "about 4", 4],
  ["jsonShape", Scorers.jsonShape(z.object({ city: z.string() })), '{"city":"Paris"}', undefined],
  ["jsonShape, strict", Scorers.jsonShape(z.object({ city: z.string() }), { strict: true }), '{"city":1}', undefined],
  ["jsonShape, fenced", Scorers.jsonShape(z.object({ city: z.string() })), '```json\n{"city":"Paris"}\n```', undefined],
] as const;

for (const [label, scorer, output, expected] of checks) {
  const { score, reason } = await scorer.score(output, expected);
  const shown = Number.isInteger(score) ? String(score) : score.toFixed(3);
  console.log(`${label.padEnd(32)} ${scorer.name.padEnd(18)} ${shown}${reason ? `  ${reason}` : ""}`);
}
