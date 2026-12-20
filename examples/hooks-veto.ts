import { posix } from "node:path";
import { Plugin, guardTools, runPreToolCall, type CustomTool } from "loopzero-sdk";
import { ToolCallBlockedError } from "loopzero-sdk/errors";

// No model is called: runPreToolCall and guardTools run the pre_tool_call chain of the plugins
// the same way the agent loop does, so a policy can be tested, or enforced on tools your own code calls.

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

// A second plugin: a person must approve deleting a database file.
const holdDatabases = Plugin.create({
  kind: "general",
  name: "hold-databases",
  version: "1.0.0",
  register(ctx) {
    ctx.on("pre_tool_call", (call) =>
      call.name === "delete_file" && String(call.args.path).endsWith(".db")
        ? { defer: true, reason: "A person must approve deleting a database file." }
        : undefined,
    );
  },
});

const plugins = [protectData, holdDatabases];

console.log("runPreToolCall:");
const paths = ["tmp/cache.json", "data/customers.db", "tmp/../data/customers.db", "tmp\\..\\data\\customers.db", "tmp/old.db"];
for (const path of paths) {
  const decision = await runPreToolCall(plugins, { name: "delete_file", args: { path }, agentId: "test", runId: "test" });
  console.log(`  ${path.padEnd(26)} ${decision === undefined ? "allowed" : JSON.stringify(decision)}`);
}

// guardTools wraps a tool so its handler runs the same chain first.
const deleteFile: CustomTool = {
  name: "delete_file",
  description: "Delete a file in the workspace.",
  inputSchema: { type: "object", properties: { path: { type: "string" } }, required: ["path"] },
  handler: (input) => `deleted ${String(input.path)}`,
};
const [guarded] = guardTools([deleteFile], plugins, { agentId: "my-app" });

console.log("\nguardTools:");
for (const path of ["tmp/cache.json", "data/customers.db", "tmp/old.db"]) {
  try {
    console.log(`  ${path.padEnd(18)} ${await guarded.handler({ path })}`);
  } catch (error) {
    if (!(error instanceof ToolCallBlockedError)) throw error;
    console.log(`  ${path.padEnd(18)} ${error.name}: ${error.message}`);
  }
}
