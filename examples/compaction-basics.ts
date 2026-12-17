import {
  CONTEXT_WINDOW_FLOOR,
  CONTEXT_WINDOW_MARGIN,
  estimateTokens,
  isContextOverflowError,
  resolveEffectiveContextWindow,
  shouldCompact,
} from "loopzero-sdk/compaction";
import { ConfigurationError } from "loopzero-sdk/errors";

// 1. Estimate the next request. The estimate is ceil(characters / 4).
const transcript = "hello world ".repeat(50);
console.log("Estimated tokens:", estimateTokens(transcript));

// 2. Find the window to budget against: the model's window, minus a 5% margin.
const catalog = 128_000; // what getModelInfo(id)?.limit?.context returns for a 128k model
const window = resolveEffectiveContextWindow({ catalog, margin: CONTEXT_WINDOW_MARGIN, floor: CONTEXT_WINDOW_FLOOR });
console.log("Catalog window: ", catalog);
console.log("Effective:      ", window);

// 3. Decide before you send.
console.log("Near limit?     ", shouldCompact({ estimated: 116_000, contextWindow: window.window, buffer: 2_000, maxOutput: 4_000 }));
console.log("Room left?      ", shouldCompact({ estimated: 20_000, contextWindow: window.window, buffer: 2_000, maxOutput: 4_000 }));

// 4. Or react after the provider refuses: the run error carries code "context_too_long".
const refused = new ConfigurationError("prompt is too long", { code: "context_too_long" });
console.log("Overflow error? ", isContextOverflowError(refused));
console.log("Other error?    ", isContextOverflowError(new Error("context_too_long")));
