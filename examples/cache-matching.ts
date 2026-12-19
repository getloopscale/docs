import { Cache, createLexicalEmbedder } from "loopzero-sdk-cache";

// The built-in lexical embedder makes no network call, so this runs the same way every time.
const cache = Cache.semantic({
  embedder: createLexicalEmbedder(),
  threshold: 0.4, // cosine distance: a stored prompt within 0.4 of the new one is a hit
});

await cache.remember("How do I deploy the app?", "Run `npm run ship` from the repository root.");

const prompts = [
  "How do I deploy the app?", //        the same prompt
  "  how do I DEPLOY the app? ", //     same words, other case and spacing
  "How do I deploy my application?", // two words differ
  "How do I delete the app?", //        one word differs, and the meaning flips
  "What is the capital of France?", //  shares only "the": distance 0.83
];

for (const prompt of prompts) {
  const result = await cache.consult(prompt);
  const how = !result.hit
    ? "miss"
    : result.source === "kv"
      ? "kv hit"
      : `semantic hit, distance ${result.distance?.toFixed(2)}`;
  console.log(`${JSON.stringify(prompt).padEnd(36)} ${how}`);
}

const stats = cache.stats();
console.log(`\nentries=${stats.entries} kvHits=${stats.kvHits} semanticHits=${stats.semanticHits} misses=${stats.misses}`);
