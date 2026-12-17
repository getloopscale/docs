import { createServer, type AddressInfo } from "node:net";
import { Agent, isTransientError, LoopZeroAgentError, NetworkError } from "loopzero-sdk";

// A real call to a model server that is not running. Open a free port on this machine and close it
// again, so the connection is refused: every run fails the same way, with no account and no network.
// Point `url` at a server that is running and the same code prints "status: finished" and no error.
const probe = createServer();
await new Promise<void>((resolve) => probe.listen(0, "127.0.0.1", resolve));
const { port } = probe.address() as AddressInfo;
await new Promise((resolve) => probe.close(resolve));

const options = {
  apiKey: "sk-local",
  model: { id: "local-model", url: `http://127.0.0.1:${port}/v1` },
};

// 1. The default: wait() resolves and result.error says why the run failed.
const agent = await Agent.create(options);
const result = await (await agent.send("Summarise yesterday's orders.")).wait();
console.log(`status: ${result.status}`);
if (result.status === "error" && result.error) {
  const cause = result.error.cause;
  console.log(`error.code: ${result.error.code}`);
  console.log(`cause: ${cause?.name} (${cause?.code})`);
  console.log(`message: ${result.error.message}`);
  console.log(`retryable: ${isTransientError(cause)}`);
}
await agent.dispose();

// 2. The same failure with throwOnError: true. wait() rejects with the typed cause.
const strict = await Agent.create({ ...options, throwOnError: true });
try {
  const ok = await (await strict.send("Summarise yesterday's orders.")).wait();
  console.log(`status: ${ok.status}`);
} catch (err) {
  console.log(`caught: ${err instanceof Error ? err.name : typeof err}`);
  console.log(`instanceof NetworkError: ${err instanceof NetworkError}`);
  console.log(`instanceof LoopZeroAgentError: ${err instanceof LoopZeroAgentError}`);
} finally {
  await strict.dispose();
}
