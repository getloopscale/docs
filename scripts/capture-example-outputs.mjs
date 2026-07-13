// Capture the REAL output of each example once, and bake it into the docs.
//
// Runs every example (from loopzero-sdk/examples/manifest.json) via the runner's
// generated copies (runner/examples/<slug>.ts) against a free model, captures
// stdout, and writes components/example-outputs/<slug>.json. The docs "Run"
// button replays this — real output, no runtime backend, no visitor key.
//
// Usage:
//   OPENROUTER_API_KEY=sk-or-... node scripts/capture-example-outputs.mjs
//   OPENROUTER_API_KEY=sk-or-... node scripts/capture-example-outputs.mjs agent-basics   # one
//
// Requires the runner deps installed once: (cd runner && npm install).

import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SDK = process.env.LOOPZERO_SDK_REPO ?? join(ROOT, "..", "..", "loopzero-tools", "loopzero-sdk");
const RUNNER = join(ROOT, "runner");
const TSX_BIN = join(RUNNER, "node_modules", ".bin", "tsx");
const OUT_DIR = join(ROOT, "components", "example-outputs");
const API_KEY = process.env.OPENROUTER_API_KEY;

if (!API_KEY) {
  console.error("Set OPENROUTER_API_KEY (a free-model key is fine).");
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(join(SDK, "examples", "manifest.json"), "utf8"));
const only = process.argv[2];
const examples = manifest.examples.filter((e) => !only || e.slug === only);
mkdirSync(OUT_DIR, { recursive: true });

function runExample(slug) {
  return new Promise((resolve, reject) => {
    const child = spawn(TSX_BIN, [join(RUNNER, "examples", `${slug}.ts`)], {
      cwd: RUNNER,
      env: { ...process.env, OPENROUTER_API_KEY: API_KEY },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("timeout"));
    }, 120_000);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("error", reject);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) return reject(new Error(err.trim() || `exit ${code}`));
      const lines = out.split("\n").filter((l) => !l.startsWith("[loopzero-sdk]"));
      while (lines.length && lines[lines.length - 1] === "") lines.pop();
      resolve(lines);
    });
  });
}

// A stamp passed in (Date is fine in a plain script) — kept coarse (date only).
const capturedAt = new Date().toISOString().slice(0, 10);

for (const ex of examples) {
  process.stdout.write(`capturing ${ex.slug} … `);
  try {
    const lines = await runExample(ex.slug);
    const payload = { slug: ex.slug, capturedAt, lines };
    writeFileSync(join(OUT_DIR, `${ex.slug}.json`), `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`ok (${lines.length} lines)`);
  } catch (e) {
    console.error(`FAILED: ${e.message}`);
    process.exitCode = 1;
  }
}
