import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fingerprintHookGate, hookFingerprint, listProjectHooks } from "loopzero-sdk";

// No model is called: this is the review step an owner runs before any agent starts.
const project = mkdtempSync(join(tmpdir(), "hooks-fingerprints-"));
mkdirSync(join(project, ".loopzero"));
writeFileSync(
  join(project, ".loopzero", "hooks.json"),
  JSON.stringify({
    hooks: {
      PreToolUse: [{ matcher: "^write_file$", hooks: [{ type: "command", command: "node .loopzero/policy.mjs", timeout: 10 }] }],
      PostToolUse: [{ hooks: [{ type: "command", command: "node .loopzero/audit.mjs" }] }],
    },
  }),
);

// 1. What the project would run.
const hooks = await listProjectHooks(project);
for (const hook of hooks) {
  console.log(`${hook.sourceEvent} (${hook.event}) ${hook.matcher ?? "(any tool)"} "${hook.command}"`);
  console.log(`  from ${relative(project, hook.sourcePath ?? "")}, timeout ${hook.timeoutMs} ms`);
  console.log(`  fingerprint ${hook.fingerprint}`);
}

// 2. The fingerprint is a plain function of three fields.
const [policy, audit] = hooks;
console.log("\nsame as hookFingerprint():", hookFingerprint(policy) === policy.fingerprint);
console.log("timeout 11 s instead of 10:", hookFingerprint({ ...policy, timeoutMs: 11_000 }).slice(0, 12) + "…");

// 3. A gate that approves the policy command only.
const gate = fingerprintHookGate([policy.fingerprint.toUpperCase()]);
console.log("\npolicy approved:", await gate.approve?.(policy));
console.log("audit approved: ", await gate.approve?.(audit));

// 4. A stored value that is not a fingerprint.
try {
  fingerprintHookGate([policy.fingerprint, "abc123"]);
} catch (error) {
  const { code, message } = error as { code?: string; message: string };
  console.log(`\n${code}: ${message}`);
}
