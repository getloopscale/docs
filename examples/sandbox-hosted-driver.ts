import { HostedSandbox, type HostedSandboxDriver, SandboxReattachError } from "loopzero-sdk/sandbox";
import { createFakeSandboxHost } from "loopzero-sdk/testing";

// A stand-in for a provider's SDK: each sandbox is a temporary folder of this machine.
const provider = createFakeSandboxHost();

// The driver: the few calls HostedSandbox needs from a provider. An instance is the sandbox id here.
const driver: HostedSandboxDriver<string> = {
  provider: "fake-cloud",
  create: () => provider.create(),
  find: async (id) => {
    if (!provider.has(id)) throw new Error(`gone: ${id}`);
    return id;
  },
  idOf: (id) => id,
  run: (id, command, { cwd, env, timeoutMs }) => provider.run(id, command, { cwd, env, timeoutMs }),
  write: (id, path, content) => provider.write(id, path, content),
  destroy: (id) => provider.destroy(id),
  // The errors that mean "this sandbox no longer exists", as opposed to a real failure.
  isGone: (error) => error instanceof Error && /^(gone:|no sandbox)/.test(error.message),
};

// First connection: no id, so a new sandbox is created.
const first = await HostedSandbox.connect(driver, { workDir: "/work", envs: { STAGE: "test" } });
console.log("start:    ", await first.start());
await first.writeFile("notes.txt", "kept across reconnects\n");
console.log("exit code:", (await first.execute("exit 3")).exitCode);
console.log("env:      ", (await first.execute('echo "STAGE=$STAGE"')).stdout.trim());

// A second connection in this process reattaches by id. The fake host keeps its sandboxes in memory,
// so reattaching from another process needs a real provider.
const again = await HostedSandbox.connect(driver, { workDir: "/work", sandboxId: first.sandboxId });
console.log("reattach: ", await again.start(), "->", (await again.readFile("notes.txt")).trim());

// The provider ends the sandbox. restart() cannot bring it back; reset() starts an empty one.
await provider.destroy(first.sandboxId);
await again.restart().catch((error: Error) => console.log("restart:  ", error.name, "-", error.message));
console.log("reset:    ", await again.reset());

// Reattaching to a sandbox that is gone, when that exact one is required.
try {
  await HostedSandbox.connect(driver, { sandboxId: "sbx-1", reattach: "required" });
} catch (error) {
  if (error instanceof SandboxReattachError) console.log("required: ", error.code, "-", error.message);
}

await again.dispose();
