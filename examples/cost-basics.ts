import { computeCost } from "loopzero-sdk";

const cost = computeCost({
  usage: { inputTokens: 1500, outputTokens: 500, totalTokens: 2000 },
  provider: "openai",
  model: "gpt-4o-mini",
});

console.log("Amount USD:", cost.amountUsd);
console.log("Status:    ", cost.status);
console.log("Breakdown: ", JSON.stringify(cost.detail));
