import { Budget, BudgetExceededError, chargeAndCheckThresholds, preflightCheck } from "loopzero-sdk";

// A process-wide budget: $1 per UTC day and $0.25 per rolling hour. Block mode refuses
// a call before it starts when its estimate would cross either limit.
const budget = Budget.create({
  name: "support-bot",
  scope: "process",
  mode: "block",
  limits: [
    { window: "1d", limitUsd: 1 },
    { window: "1h", limitUsd: 0.25 },
  ],
  onThreshold: (e) => console.log(`  threshold ${e.threshold * 100}% of ${e.window}: $${e.spentUsd.toFixed(2)} of $${e.limitUsd}`),
  onExceed: (e) => console.log(`  exceeded ${e.window}: $${e.spentUsd.toFixed(2)} of $${e.limitUsd}`),
});

// Each "call" checks its estimate first, then charges what it really cost.
for (const [estimate, actual] of [[0.1, 0.09], [0.1, 0.12], [0.05, 0.04], [0.03, 0.03]]) {
  try {
    preflightCheck("support-bot", estimate);
  } catch (error) {
    if (!(error instanceof BudgetExceededError)) throw error;
    console.log(`refused: ${error.code} (${error.window} window, limit $${error.limitUsd})`);
    console.log(`  ${error.message}`);
    continue;
  }
  console.log(`call allowed, estimate $${estimate}, charged $${actual}`);
  await chargeAndCheckThresholds("support-bot", actual);
}

console.log("spent today:     $" + budget.spentIn("1d").toFixed(2));
console.log("left this hour:  $" + budget.remainingIn("1h").toFixed(2));
console.log("left this week:  " + budget.remainingIn("1w") + " (no 1w limit)");
for (const s of Budget.snapshot()) {
  console.log(`snapshot ${s.window}: spent $${s.spentUsd.toFixed(2)}, ratio ${s.ratio.toFixed(2)}, held $${s.heldUsd}`);
}
