import { estimateTokens, shouldCompact } from "loopzero-sdk/compaction";

const transcript = "hello world ".repeat(50);

console.log("Estimated tokens:", estimateTokens(transcript));
console.log("Near limit? ", shouldCompact({ estimated: 9700, contextWindow: 10000, buffer: 500 }));
console.log("Room left?  ", shouldCompact({ estimated: 5000, contextWindow: 10000, buffer: 500 }));
