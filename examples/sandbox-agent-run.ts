// Needs: an OpenRouter key in OPENROUTER_API_KEY (the example calls a real model).
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";
import { LocalSandbox } from "loopzero-sdk/sandbox";
import { createShellTool } from "loopzero-sdk-tools";

// A new empty folder. Each command starts here. LocalSandbox does not confine
// commands: one that runs `cd ..` can still reach the rest of the disk.
const workDir = await mkdtemp(join(tmpdir(), "sandbox-agent-"));

// The backend every shell_exec call runs in.
const sandbox = new LocalSandbox({ workDir, timeoutMs: 10_000 });
await sandbox.writeFile("package.json", '{ "name": "demo", "version": "1.0.0" }\n');

// Count the tool calls, to show the model's commands went through the tool.
let shellCalls = 0;
const agent = await Agent.create({
  // Your OpenRouter key.
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You run shell commands with the shell_exec tool exactly as the user writes them. Answer in one sentence.",
  tools: [createShellTool({ projectRoot: workDir, sandbox })],
  onToolEnd: ({ toolName }) => {
    if (toolName === "shell_exec") shellCalls++;
  },
});

try {
  const prompt =
    "Run `cat package.json`, then run `echo \"$(cat package.json | wc -l) line\" > report.txt`. Tell me the package name.";
  let result = await (await agent.send(prompt)).wait();
  // A model call can fail for a reason outside your code (a timeout, a rate limit). Try once more.
  if (result.status === "error") result = await (await agent.send(prompt)).wait();
  console.log("status:          ", result.status);
  if (result.status !== "finished") console.log("error:           ", result.error?.message);
  console.log("shell_exec calls:", shellCalls);
  console.log("reply:           ", result.result);
  // The model's second command wrote this file in the sandbox folder.
  const report = join(workDir, "report.txt");
  console.log("report.txt:      ", existsSync(report) ? (await readFile(report, "utf8")).trim() : "(not written)");
} finally {
  await agent.dispose();
  await rm(workDir, { recursive: true, force: true });
}
