import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Each run of this file starts two child processes that share one cache directory, to show
// that an entry written by one process is a hit in the next. The child code is below.
if (process.argv[2] === "child") {
  const { Cache, createLexicalEmbedder } = await import("loopzero-sdk-cache");
  const [n, dir] = [process.argv[3], process.argv[4]!];
  const cache = Cache.semantic({
    embedder: createLexicalEmbedder(),
    namespace: "support",
    persistence: { backend: "json", dir },
  });
  const prompt = "How do I reset my password?";
  const cached = await cache.consult(prompt);
  if (cached.hit) {
    console.log(`process ${n}: ${cached.source} hit -> ${cached.response}`);
  } else {
    console.log(`process ${n}: miss, storing an answer`);
    await cache.remember(prompt, "Open Settings, then Security, then Reset password.");
    await cache.flush(); // writes are debounced by 200 ms; flush before the process ends
  }
  console.log(`  counters of process ${n}: entries=${cache.stats().entries} kvHits=${cache.stats().kvHits} misses=${cache.stats().misses}`);
  process.exit(0);
}

const dir = mkdtempSync(join(tmpdir(), "cache-json-"));
const self = fileURLToPath(import.meta.url);
for (const n of ["1", "2"]) {
  // process.execArgv carries the TypeScript loader this file runs under (tsx).
  const run = spawnSync(process.execPath, [...process.execArgv, self, "child", n, dir], { encoding: "utf8" });
  process.stdout.write(run.stdout + run.stderr);
}

console.log("\nfiles in the directory:", readdirSync(dir).join(", "));
const snapshot = JSON.parse(readFileSync(join(dir, "support.json"), "utf8"));
console.log("snapshot fields:", Object.keys(snapshot).join(", "));
console.log("entry fields:   ", Object.keys(snapshot.entries[0]).join(", "));
console.log("stored prompt:  ", snapshot.entries[0].prompt);
console.log("vector length:  ", snapshot.entries[0].vector.length);

// A file that is not valid JSON is skipped with a warning; the cache starts empty.
writeFileSync(join(dir, "broken.json"), "{not json");
const { Cache, createLexicalEmbedder } = await import("loopzero-sdk-cache");
const broken = Cache.semantic({
  embedder: createLexicalEmbedder(),
  namespace: "broken",
  persistence: { backend: "json", dir },
});
console.log("\nentries loaded from broken.json:", broken.stats().entries);
