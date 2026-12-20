import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, posix } from "node:path";
import { Agent, Plugin, type CustomTool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Scripted model: a hook test needs the model to make the same tool calls on every run. The local
// server also records each HTTP request, so the test can read the tool results the model received.
const model = await startScriptedModelServer({
  steps: [
    {
      toolCalls: [
        { id: "call_1", name: "delete_file", input: { path: "tmp/cache.json" } },
        { id: "call_2", name: "delete_file", input: { path: "data/customers.db" } },
        { id: "call_3", name: "delete_file", input: { path: "tmp/../data/customers.db" } },
        { id: "call_4", name: "write_file", input: { path: ".env.local", content: "TOKEN=abc" } },
        { id: "call_5", name: "write_file", input: { path: "notes.md", content: "hello" } },
      ],
    },
    { text: "(scripted final answer)" },
  ],
});

// Keep the SDK's registry and session files in a temporary directory.
process.env.LOOPZERO_STATE_DIR = mkdtempSync(join(tmpdir(), "hooks-test-state-"));

// A project whose PreToolUse command refuses writes to .env files.
const project = mkdtempSync(join(tmpdir(), "hooks-test-"));
mkdirSync(join(project, ".loopzero"));
writeFileSync(
  join(project, ".loopzero", "hooks.json"),
  JSON.stringify({
    hooks: { PreToolUse: [{ matcher: "^write_file$", hooks: [{ type: "command", command: "node .loopzero/policy.mjs" }] }] },
  }),
);
writeFileSync(
  join(project, ".loopzero", "policy.mjs"),
  `let raw = "";
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  const path = String(JSON.parse(raw).tool_input?.path ?? "");
  if (/\\.env(\\.|$)/.test(path)) console.log(JSON.stringify({ decision: "deny", reason: "no secrets in .env files" }));
});
`,
);

// The plugin under test, the guard from "Block a tool call": deletes are allowed under tmp/ only.
const trace: string[] = [];
const guard = Plugin.create({
  kind: "general",
  name: "protect-data",
  version: "1.0.0",
  register(ctx) {
    ctx.on("pre_tool_call", (call) => {
      trace.push(`pre_tool_call ${call.name} ${JSON.stringify(call.args)}`);
      if (call.name !== "delete_file") return undefined;
      const raw = typeof call.args.path === "string" ? call.args.path : "";
      const path = raw.includes("\\") ? "" : posix.normalize(raw);
      if (path.startsWith("tmp/")) return undefined;
      return { block: true, message: `Only files under tmp/ may be deleted, not "${raw}".` };
    });
  },
});

// Plain tool objects: a JSON Schema for the input and a handler that reads it.
const tools: CustomTool[] = [
  {
    name: "delete_file",
    description: "Delete a file.",
    inputSchema: { type: "object", properties: { path: { type: "string" } }, required: ["path"] },
    handler: (input) => `deleted ${(input as { path: string }).path}`,
  },
  {
    name: "write_file",
    description: "Write a file.",
    inputSchema: {
      type: "object",
      properties: { path: { type: "string" }, content: { type: "string" } },
      required: ["path", "content"],
    },
    handler: (input) => `wrote ${(input as { path: string }).path}`,
  },
];

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  tools,
  plugins: [guard],
  local: { cwd: project, settingSources: ["project"] },
  onToolStart: ({ toolName, args }) => void trace.push(`ran ${toolName} ${JSON.stringify(args)}`),
});

const denied: string[] = [];
const run = await agent.send("Clean up and save the settings.", {
  onRunEvent: (event) => {
    if (event.type === "permission_denied") denied.push(`${event.source}: ${event.toolName} (${event.message})`);
  },
});
const result = await run.wait();

// Calls of one step run in parallel, so sort what the callbacks recorded.
console.log("Hooks and handlers:");
for (const line of trace.sort()) console.log(`  ${line}`);

console.log("\npermission_denied events:");
for (const line of denied.sort()) console.log(`  ${line}`);

// The second model request carries the tool results, exactly as the model read them.
console.log("\nWhat the model read back:");
for (const message of model.requests[1]?.messages ?? []) {
  if (message.role === "tool") console.log(`  ${String(message.content)}`);
}

console.log("\nstatus:", result.status);
console.log("model calls:", model.requests.length);

model.assertConsumed(); // throws if the agent made fewer or more model calls than scripted
await agent.dispose();
await model.close();
