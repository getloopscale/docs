import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LocalSandbox } from "loopzero-sdk/sandbox";
import { createShellTool } from "loopzero-sdk-tools";

// A new empty folder. Each command starts here. LocalSandbox does not confine
// commands: one that runs `cd ..` can still reach the rest of the disk.
const workDir = await mkdtemp(join(tmpdir(), "sandbox-tool-"));

// The backend every command runs in.
const sandbox = new LocalSandbox({ workDir, timeoutMs: 10_000 });
await sandbox.writeFile("package.json", '{ "name": "demo", "version": "1.0.0" }\n');

const shell = createShellTool({ projectRoot: workDir, sandbox });
console.log("tool:", shell.name);

// Call the tool the way the agent does when the model sends a shell_exec call.
const calls = [
  { command: "cat package.json" },
  { command: "ls missing-folder" },
  { command: "sleep 3", timeout_ms: 300 },
];
for (const input of calls) {
  const result = await shell.handler(input);
  const label = input.timeout_ms ? `${input.command} (timeout_ms ${input.timeout_ms})` : input.command;
  console.log(`${label} -> ${String(result)}`);
}

await rm(workDir, { recursive: true, force: true });
