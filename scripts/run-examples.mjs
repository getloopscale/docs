#!/usr/bin/env node
// Runs examples/<slug>.ts against the installed loopzero-sdk and checks what each one prints.
//
//   node scripts/run-examples.mjs                      # check every example
//   node scripts/run-examples.mjs --offline            # check only the ones that call no model
//   node scripts/run-examples.mjs --record quickstart  # write the output the page and "Run" show
//
// An exit code of 0 proves little: an example can finish without doing what its page says. So:
//   - an example that calls no model must print its record (components/example-outputs/<slug>.txt);
//   - an example that calls a model has patterns in examples/expectations.json, and its output must
//     match each one. It needs OPENROUTER_API_KEY, and gets a second attempt;
//   - an SDK warning is a failure, because that is how the SDK reports work it did not do.
//
// --record refuses an example whose patterns do not match. Review the diff of the others.

import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TSX_BIN = join(ROOT, "node_modules", ".bin", "tsx");
const TIMEOUT_MS = 120_000;
const SDK_WARNING = /^\[loopzero(-sdk)?\]/;

const { values: flags, positionals } = parseArgs({
  allowPositionals: true,
  options: { offline: { type: "boolean" }, record: { type: "boolean" } },
});
const expectations = JSON.parse(readFileSync(join(ROOT, "examples", "expectations.json"), "utf8"));
const available = readdirSync(join(ROOT, "examples"))
  .filter((file) => file.endsWith(".ts"))
  .map((file) => file.slice(0, -".ts".length));

const callsModel = (slug) => Object.hasOwn(expectations, slug);
const recordPath = (slug) => join(ROOT, "components", "example-outputs", `${slug}.txt`);

function selectSlugs() {
  const unknown = [...positionals, ...Object.keys(expectations)].filter((s) => !available.includes(s));
  if (unknown.length > 0) throw new Error(`No such example: ${unknown.join(", ")}`);
  const chosen = positionals.length > 0 ? positionals : available;
  const slugs = flags.offline ? chosen.filter((slug) => !callsModel(slug)) : chosen;
  if (slugs.length === 0) throw new Error("No example selected");
  if (slugs.some(callsModel) && !process.env.OPENROUTER_API_KEY) {
    throw new Error("Set OPENROUTER_API_KEY, or pass --offline to skip the examples that call a model");
  }
  return slugs;
}

function runExample(slug) {
  const cwd = mkdtempSync(join(tmpdir(), `docs-example-${slug}-`));
  return new Promise((resolve, reject) => {
    const child = spawn(TSX_BIN, [join(ROOT, "examples", `${slug}.ts`)], {
      cwd,
      stdio: ["ignore", "pipe", "pipe"],
      timeout: TIMEOUT_MS,
      killSignal: "SIGKILL",
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (code, signal) => {
      if (code !== 0) return reject(new Error(stderr.trim() || `exit ${code ?? signal}`));
      const warning = `${stdout}\n${stderr}`.split("\n").find((line) => SDK_WARNING.test(line));
      if (warning !== undefined) return reject(new Error(`the SDK warned: ${warning}`));
      if (stdout.trim() === "") return reject(new Error("the example printed nothing"));
      resolve(`${stdout.trimEnd()}\n`);
    });
  }).finally(() => rmSync(cwd, { recursive: true, force: true }));
}

function checkOutput(slug, output) {
  if (callsModel(slug)) {
    const missing = expectations[slug].filter((pattern) => !new RegExp(pattern, "im").test(output));
    if (missing.length > 0) throw new Error(`no match for ${missing.join(" and ")} in:\n${output}`);
  } else if (!flags.record) {
    const record = readFileSync(recordPath(slug), "utf8");
    if (output !== record) throw new Error(`expected:\n${record}\ngot:\n${output}`);
  }
}

async function attempt(slug) {
  const output = await runExample(slug);
  checkOutput(slug, output);
  return output;
}

for (const slug of selectSlugs()) {
  try {
    const output = await attempt(slug).catch((error) => {
      if (!callsModel(slug)) throw error;
      console.warn(`retry   ${slug}: ${error.message}`);
      return attempt(slug);
    });
    if (flags.record) writeFileSync(recordPath(slug), output);
    console.log(`ok      ${slug}`);
  } catch (error) {
    console.error(`FAILED  ${slug}: ${error.message}`);
    process.exitCode = 1;
  }
}
