import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// The command's script, found from the installed package. Resolving does not load the package.
const bin = fileURLToPath(new URL("../bin/loopzero-acp.mjs", import.meta.resolve("loopzero-acp")));

// An entry file that exports a factory. The checks below stop before any agent is built.
const dir = mkdtempSync(join(tmpdir(), "acp-cli-"));
const entry = join(dir, "agent.mjs");
writeFileSync(entry, "export default (sessionId) => ({ agentId: sessionId, send() {} });\n");

function run(label: string, args: string[]) {
  const result = spawnSync(process.execPath, [bin, ...args], { input: "", encoding: "utf8" });
  const firstLine = result.stderr.split("\n")[0];
  console.log(`${label}\n  exit ${result.status}: ${firstLine}`);
}

run("--help", ["--help"]);
run("entry that does not exist", ["--entry", "/no/such/agent.ts"]);
run("unknown permission mode", ["--entry", entry, "--permission", "maybe"]);
run("timeout of 0", ["--entry", entry, "--permission-timeout-ms", "0"]);
run("timeout that is not a number", ["--entry", entry, "--permission-timeout-ms", "soon"]);

rmSync(dir, { recursive: true, force: true });
