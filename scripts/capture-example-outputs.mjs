#!/usr/bin/env node
// Runs examples/<slug>.ts against the installed loopzero-sdk and records the output that the docs
// "Run" button replays and its page shows (components/example-outputs/<slug>.txt).
//
//   node scripts/capture-example-outputs.mjs               # every example
//   node scripts/capture-example-outputs.mjs quickstart    # only the named ones
//
// Examples that call a model need OPENROUTER_API_KEY. An example that fails keeps its old record
// and makes the command exit 1. SDK warnings are printed, because an example can exit 0 without
// doing what its page says.

import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "components", "example-outputs");
const TSX_BIN = join(ROOT, "node_modules", ".bin", "tsx");
const TIMEOUT_MS = 120_000;

function runExample(slug) {
  return new Promise((resolve, reject) => {
    const child = spawn(TSX_BIN, [join(ROOT, "examples", `${slug}.ts`)], {
      cwd: mkdtempSync(join(tmpdir(), `docs-example-${slug}-`)),
      stdio: ["ignore", "pipe", "pipe"],
      timeout: TIMEOUT_MS,
      killSignal: "SIGKILL",
    });
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk) => (out += chunk));
    child.stderr.on("data", (chunk) => (err += chunk));
    child.on("error", reject);
    child.on("close", (code, signal) => {
      if (code !== 0) return reject(new Error(err.trim() || `exit ${code ?? signal}`));
      const lines = out.trimEnd().split("\n").filter((line) => !line.startsWith("[loopzero-sdk]"));
      if (lines.join("").trim() === "") return reject(new Error("the example printed nothing"));
      const warnings = err.split("\n").filter((line) => line.startsWith("[loopzero-sdk]"));
      resolve({ lines, warnings });
    });
  });
}

const requested = process.argv.slice(2);
const slugs = requested.length
  ? requested
  : readdirSync(join(ROOT, "examples"))
      .filter((file) => file.endsWith(".ts"))
      .map((file) => file.slice(0, -".ts".length));
mkdirSync(OUT_DIR, { recursive: true });

for (const slug of slugs) {
  try {
    const { lines, warnings } = await runExample(slug);
    writeFileSync(join(OUT_DIR, `${slug}.txt`), `${lines.join("\n")}\n`);
    console.log(`ok      ${slug} (${lines.length} lines)`);
    for (const warning of warnings) console.warn(`        ${warning}`);
  } catch (error) {
    console.error(`FAILED  ${slug}: ${error.message.slice(0, 300)}`);
    process.exitCode = 1;
  }
}
