import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";
import { LocalSandbox } from "loopzero-sdk/sandbox";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { createShellTool } from "loopzero-sdk-tools";

// A new empty folder, so the example never touches your project's files.
const workDir = await mkdtemp(join(tmpdir(), "sandbox-agent-"));

// The backend every command of the agent runs in. To swap it for a DockerSandbox or
// createSandboxBackend, keep passing this workDir so nothing touches your project.
const sandbox = new LocalSandbox({ workDir, timeoutMs: 10_000 });
await sandbox.writeFile("package.json", '{ "name": "demo", "version": "1.0.0" }\n');

// The shell tool runs each command through sandbox.execute.
const shell = createShellTool({ projectRoot: workDir, sandbox });

// A local model with a fixed script, so the run is offline: it calls the tool
// three times in one step, then answers.
const model = await startScriptedModelServer({
  steps: [
    {
      toolCalls: [
        { id: "read", name: "shell_exec", input: { command: "cat package.json" } },
        { id: "fail", name: "shell_exec", input: { command: "ls missing-folder" } },
        { id: "slow", name: "shell_exec", input: { command: "sleep 3", timeout_ms: 300 } },
      ],
    },
    { text: "The package is demo 1.0.0." },
  ],
});

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  tools: [shell],
  memory: { enabled: false },
});

const run = await agent.send("What is the package name and version?");
const result = await run.wait();

// What each command returned to the model, as the tool result it received.
const toolResults = model.requests[1]?.messages.filter((m) => m.role === "tool") ?? [];
for (const message of toolResults) console.log("tool result:", String(message.content));
console.log("status:     ", result.status);
console.log("reply:      ", result.result);

model.assertConsumed();
await agent.dispose?.();
await model.close();
await rm(workDir, { recursive: true, force: true });
