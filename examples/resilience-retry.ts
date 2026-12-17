/**
 * Retry.run around a flaky function: which errors it retries, which it throws at once,
 * and what comes out when the retries run out. Calls no model.
 */
import { ConfigurationError, NetworkError, isTransientError } from "loopzero-sdk";
import { Retry } from "loopzero-sdk/retry";

// 1. A call that fails twice with a transient error, then succeeds.
let calls = 0;
async function fetchQuote(): Promise<string> {
  calls += 1;
  if (calls < 3) throw new NetworkError(`connection reset (call ${calls})`, { code: "network_error" });
  return "42.17 USD";
}

const quote = await Retry.run(fetchQuote, {
  retries: 4,
  initialDelayMs: 50,
  // The default predicate is isTransientError. This one logs, then keeps the default verdict.
  isRetryable: (err) => {
    const retry = isTransientError(err);
    console.log(`call ${calls} failed: ${(err as Error).message}; retry: ${retry}`);
    return retry;
  },
});
console.log(`result: ${quote} after ${calls} calls`);

// 2. An error that is not transient is thrown after the first call.
calls = 0;
try {
  await Retry.run(async () => {
    calls += 1;
    throw new ConfigurationError("unknown region eu-north-9");
  });
} catch (err) {
  console.log(`${(err as Error).name} after ${calls} call: ${(err as Error).message}`);
}

// 3. When the retries run out, the last error comes out unchanged.
calls = 0;
try {
  await Retry.run(
    async () => {
      calls += 1;
      throw new NetworkError(`service down (call ${calls})`);
    },
    { retries: 2, initialDelayMs: 10 },
  );
} catch (err) {
  console.log(`${(err as Error).name} after ${calls} calls: ${(err as Error).message}`);
}
