// Single-source generation for the docs example catalog.
//
// Canonical source: loopzero-sdk/examples/<slug>/run.ts (+ examples/manifest.json).
// Emits, verbatim, two derived copies so nothing is hand-maintained twice:
//   - components/sandbox-examples/<slug>.txt  → the StackBlitz "Edit & run" sandbox
//   - runner/examples/<slug>.ts               → the hosted runner executes this file
//
// Usage:
//   node scripts/generate-sdk-examples.mjs           # write the derived files
//   node scripts/generate-sdk-examples.mjs --check   # CI drift gate: exit 1 if stale
//
// Override the SDK checkout with LOOPZERO_SDK_REPO (used in CI).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SDK = process.env.LOOPZERO_SDK_REPO ?? join(ROOT, "..", "..", "loopzero-tools", "loopzero-sdk");
const CHECK = process.argv.includes("--check");

const manifest = JSON.parse(readFileSync(join(SDK, "examples", "manifest.json"), "utf8"));

const SANDBOX_DIR = join(ROOT, "components", "sandbox-examples");
const RUNNER_DIR = join(ROOT, "runner", "examples");
if (!CHECK) {
  mkdirSync(SANDBOX_DIR, { recursive: true });
  mkdirSync(RUNNER_DIR, { recursive: true });
}

const drift = [];
function emit(path, content) {
  if (CHECK) {
    let current = "";
    try {
      current = readFileSync(path, "utf8");
    } catch {}
    if (current !== content) drift.push(path);
    return;
  }
  writeFileSync(path, content);
  console.log(`  ${path.replace(`${ROOT}/`, "")}`);
}

for (const ex of manifest.examples) {
  const src = readFileSync(join(SDK, "examples", ex.slug, "run.ts"), "utf8");
  emit(join(SANDBOX_DIR, `${ex.slug}.txt`), src);
  emit(join(RUNNER_DIR, `${ex.slug}.ts`), src);
}

if (CHECK) {
  if (drift.length > 0) {
    console.error("Example artifacts are stale — run `pnpm generate:sdk-examples`:");
    for (const p of drift) console.error(`  ${p.replace(`${ROOT}/`, "")}`);
    process.exit(1);
  }
  console.log(`ok — ${manifest.examples.length} example(s) in sync`);
} else {
  console.log(`generated ${manifest.examples.length} example(s) from ${SDK}/examples`);
}
