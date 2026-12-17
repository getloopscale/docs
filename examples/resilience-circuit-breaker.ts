/**
 * CircuitBreaker in front of a remote that times out: after three timeouts in a row the key is
 * skipped for the cooldown, then tried again. A fake clock makes the output the same on every run.
 * Calls no model.
 */
import { CircuitBreaker } from "loopzero-sdk/retry";

let now = 0; // milliseconds on a fake clock
const breaker = new CircuitBreaker({ maxTimeouts: 3, cooldownMs: 30_000, now: () => now });

// A remote that times out until second 40.
async function callInventory(): Promise<string> {
  if (now < 40_000) throw new Error("timeout");
  return "12 in stock";
}

async function guardedCall(): Promise<string> {
  if (breaker.shouldSkip("inventory")) return "skipped (breaker open)";
  try {
    const value = await callInventory();
    breaker.recordSuccess("inventory");
    return value;
  } catch {
    breaker.recordTimeout("inventory");
    return "timed out";
  }
}

for (const second of [0, 1, 2, 3, 20, 33, 40]) {
  now = second * 1000;
  console.log(`t=${second}s  ${await guardedCall()}`);
}
console.log(`other key skipped? ${breaker.shouldSkip("billing")}`);
