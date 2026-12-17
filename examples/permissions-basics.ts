import { type PermissionMode, PermissionEngine } from "loopzero-sdk";

// Ordered rules: the first rule that matches a call decides.
const engine = new PermissionEngine([
  { tool: "delete_file", action: "deny" },
  { tool: "shell", args: { command: /^git (status|log|diff)\b/ }, action: "allow" },
  { tool: /^read_/, action: "allow" },
  { tool: "deploy", action: "ask" },
]);

const calls: Array<[string, Record<string, unknown>?]> = [
  ["delete_file", { path: "notes.txt" }],
  ["read_file", { path: "notes.txt" }],
  ["shell", { command: "git status" }],
  ["shell", { command: "npm publish" }],
  ["deploy", { env: "prod" }],
  ["send_email", { to: "a@example.com" }],
];
const modes: PermissionMode[] = ["default", "plan", "acceptEdits", "bypass"];

console.log("call".padEnd(22), ...modes.map((m) => m.padEnd(12)));
for (const [tool, args] of calls) {
  const label = tool === "shell" ? `shell ${String(args?.command)}` : tool;
  console.log(label.padEnd(22), ...modes.map((m) => engine.evaluate(tool, args, m).padEnd(12)));
}
