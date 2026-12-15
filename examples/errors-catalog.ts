import {
  LoopZeroAgentError,
  AuthenticationError,
  RateLimitError,
  NetworkError,
  ConfigurationError,
  isTransientError,
} from "loopzero-sdk";

const errors: LoopZeroAgentError[] = [
  new AuthenticationError("invalid API key"),
  new RateLimitError("429 — slow down"),
  new NetworkError("connection reset", { code: "network_error" }),
  new ConfigurationError("missing model id"),
];

for (const err of errors) {
  console.log(
    `${err.name.padEnd(20)} base=${err instanceof LoopZeroAgentError} ` +
      `retryable=${err.isRetryable} transient=${isTransientError(err)}`,
  );
}
