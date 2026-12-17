import { posix } from "node:path";
import { Plugin, type PluginContext, type PreToolCallContext, type PreToolCallDecision } from "loopzero-sdk";

// The guard from "Block a tool call": deletes are allowed under tmp/ only.
const protectData = Plugin.create({
  kind: "general",
  name: "protect-data",
  version: "1.0.0",
  register(ctx) {
    ctx.on("pre_tool_call", (call) => {
      if (call.name !== "delete_file") return undefined;
      const raw = typeof call.args.path === "string" ? call.args.path : "";
      const path = raw.includes("\\") ? "" : posix.normalize(raw);
      if (path.startsWith("tmp/")) return undefined;
      return { block: true, message: `Only files under tmp/ may be deleted, not "${raw}". Ask the user instead.` };
    });
  },
});

// No model is called: register the plugin on a context that only records handlers, then call the
// pre_tool_call handler with the arguments a model could send. A quick unit test for a policy.
type PreToolCall = (call: PreToolCallContext) => PreToolCallDecision | undefined;
let handler: PreToolCall | undefined;
const recorder = {
  on: (name: string, fn: PreToolCall) => {
    if (name === "pre_tool_call") handler = fn;
    return () => undefined;
  },
} as unknown as PluginContext;
await protectData.register?.(recorder);

const paths = ["tmp/cache.json", "data/customers.db", "tmp/../data/customers.db", "tmp\\..\\data\\customers.db"];
for (const path of paths) {
  const decision = handler?.({ name: "delete_file", args: { path }, agentId: "test", runId: "test" });
  console.log(`${path.padEnd(28)} ${decision === undefined ? "allowed" : `blocked: ${decision.message}`}`);
}
