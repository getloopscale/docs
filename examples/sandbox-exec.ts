import { LocalSandbox } from "loopzero-sdk/sandbox";

const sandbox = new LocalSandbox();

const ok = await sandbox.execute("echo hello from the sandbox");
console.log("stdout:  ", ok.stdout.trim());
console.log("exitCode:", ok.exitCode);

const fail = await sandbox.execute("this-command-does-not-exist");
console.log("failed? ", fail.exitCode !== 0);
