import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, Tool, listProjectHooks } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// A throwaway project folder with a .loopzero/hooks.json.
const project = mkdtempSync(join(tmpdir(), "hooks-file-policy-"));
mkdirSync(join(project, ".loopzero"));
writeFileSync(
  join(project, ".loopzero", "hooks.json"),
  JSON.stringify(
    {
      hooks: {
        PreToolUse: [{ matcher: "^write_file$", hooks: [{ type: "command", command: "node .loopzero/policy.mjs", timeout: 10 }] }],
        PostToolUse: [{ hooks: [{ type: "command", command: "node .loopzero/audit.mjs" }] }],
      },
    },
    null,
    2,
  ),
);

// PreToolUse: refuse writes to .env files. The payload arrives as JSON on stdin.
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
  // Printing nothing and exiting 0 allows the call.
});
`,
);

// PostToolUse: append one line per finished tool call.
writeFileSync(
  join(project, ".loopzero", "audit.mjs"),
  `import { appendFileSync } from "node:fs";
let raw = "";
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  const p = JSON.parse(raw);
  appendFileSync("audit.log", p.hook_event_name + " " + p.tool_name + " " + JSON.stringify(p.tool_input) + " exit=" + p.tool_response.exitCode + "\\n");
});
`,
);

const writeFile = Tool.create({
  name: "write_file",
  description: "Write a file in the project.",
  inputSchema: z.object({ path: z.string(), content: z.string() }),
  handler: ({ path }) => `wrote ${path}`,
});

const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "write_file", input: { path: ".env", content: "TOKEN=abc" } }] },
    { toolCalls: [{ name: "write_file", input: { path: "config.json", content: "{}" } }] },
    { text: "Saved the setting in config.json." },
  ],
});

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  tools: [writeFile],
  local: { cwd: project, settingSources: ["project"] }, // "project" turns hooks.json on
});
const result = await (await agent.send("Store the API token.")).wait();

console.log("What the model read back:");
for (const message of model.requests[2]?.messages ?? []) {
  if (message.role === "tool") console.log(`- ${String(message.content)}`);
}
console.log("\nstatus:", result.status);

// PostToolUse runs in the background: wait until the audit line is there.
for (let i = 0; i < 50 && !existsSync(join(project, "audit.log")); i++) {
  await new Promise((resolve) => setTimeout(resolve, 100));
}
console.log("\naudit.log:");
console.log(readFileSync(join(project, "audit.log"), "utf8").trim());

console.log("\nHooks this project declares:");
for (const hook of await listProjectHooks(project)) {
  console.log(`- ${hook.sourceEvent} ${hook.matcher ?? "(any tool)"} "${hook.command}" ${hook.timeoutMs}ms ${hook.fingerprint.slice(0, 12)}…`);
}

model.assertConsumed();
await agent.dispose();
await model.close();
