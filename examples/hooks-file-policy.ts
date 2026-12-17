import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { listProjectHooks } from "loopzero-sdk";

// A throwaway project with the hooks.json and policy.mjs from "Add a file-based hook".
const project = mkdtempSync(join(tmpdir(), "hooks-file-policy-"));
mkdirSync(join(project, ".loopzero"));
writeFileSync(
  join(project, ".loopzero", "hooks.json"),
  JSON.stringify({
    hooks: {
      PreToolUse: [{ matcher: "^write_file$", hooks: [{ type: "command", command: "node .loopzero/policy.mjs", timeout: 10 }] }],
    },
  }),
);
writeFileSync(
  join(project, ".loopzero", "policy.mjs"),
  `let raw = "";
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  const payload = JSON.parse(raw);
  const path = String(payload.tool_input?.path ?? "");
  if (path.endsWith(".env")) {
    console.log(JSON.stringify({ decision: "deny", reason: "secrets live in .env; write config.json instead" }));
  }
});
`,
);

// No model is called: run the declared command the way the SDK does (sh -c in the project folder,
// the payload on stdin) and read its answer. A quick test for a hook script before an agent uses it.
const [hook] = await listProjectHooks(project);
console.log(`${hook.sourceEvent} ${hook.matcher} "${hook.command}" timeout ${hook.timeoutMs} ms`);

for (const path of [".env", "config.json"]) {
  const payload = {
    event: "preToolUse",
    tool: "write_file",
    input: { path, content: "TOKEN=abc" },
    agentId: "test",
    runId: "test",
    cwd: project,
    hook_event_name: "PreToolUse",
    tool_name: "write_file",
    tool_input: { path, content: "TOKEN=abc" },
  };
  const run = spawnSync("sh", ["-c", hook.command], { cwd: project, input: JSON.stringify(payload), encoding: "utf8" });
  const answer = run.stdout.trim();
  console.log(`write_file ${path.padEnd(11)} exit ${run.status} ${answer === "" ? "(no output: allowed)" : answer}`);
}
