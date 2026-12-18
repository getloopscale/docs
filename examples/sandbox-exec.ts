import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LocalSandbox } from "loopzero-sdk/sandbox";

// A secret in the parent environment, to show that commands do not see it.
process.env.DEMO_API_KEY = "sk-demo-123";

// A new empty folder, so the file helpers below never write into your project.
const workDir = await mkdtemp(join(tmpdir(), "sandbox-exec-"));
const sandbox = new LocalSandbox({ workDir, timeoutMs: 5_000 });

// 1. A command that works.
const ok = await sandbox.execute("echo hello from the sandbox");
console.log("ok:      ", JSON.stringify(ok));

// 2. A command that fails with its own exit code. LocalSandbox reports 1, whatever the code was.
const failed = await sandbox.execute("echo 'about to fail' >&2; exit 3");
console.log("exit 3:  ", JSON.stringify(failed));

// 3. A command that runs past its timeout. The output so far is kept.
const slow = await sandbox.execute("echo started; sleep 2", { timeoutMs: 200 });
console.log("timeout: ", JSON.stringify(slow));

// 4. The secret-like variable is dropped from the command's environment.
const env = await sandbox.execute('echo "DEMO_API_KEY=[$DEMO_API_KEY]"');
console.log("env:     ", env.stdout.trim());

// 5. File helpers: writeFile goes through uploadFile, readFile runs cat, listDir runs ls and grep runs grep.
await sandbox.writeFile("notes/todo.txt", "ship the docs\n");
console.log("readFile:", JSON.stringify(await sandbox.readFile("notes/todo.txt")));
console.log("listDir: ", await sandbox.listDir("notes"));
console.log("grep:    ", await sandbox.grep("docs", "notes"));

await rm(workDir, { recursive: true, force: true });
