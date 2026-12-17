import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { CustomTool } from "loopzero-sdk";
import { agentOptionsFromDefinition } from "loopzero-sdk/a2a";
import { discoverSubagents, loadSubagentDefinition } from "loopzero-sdk/subagents-loader";

// A fresh project folder, so the example never touches your own .loopzero/agents/.
const cwd = mkdtempSync(join(tmpdir(), "subagents-from-disk-"));
const agentsDir = join(cwd, ".loopzero", "agents");
mkdirSync(agentsDir, { recursive: true });
writeFileSync(
  join(agentsDir, "reviewer.md"),
  ["---", "description: Review a change for bugs.", "tools: read_file", "---", "You review code. List bugs only."].join("\n"),
);
writeFileSync(
  join(agentsDir, "planner.md"),
  ["---", "description: Break a feature into steps.", "model: openai/o4-mini", "reasoning_effort: low", "---", "You plan work."].join("\n"),
);

console.log("discoverSubagents():");
const found = await discoverSubagents(cwd);
for (const name of Object.keys(found).sort()) {
  const definition = found[name]!;
  console.log(`  ${name}: model=${JSON.stringify(definition.model ?? "(inherit)")} tools=${JSON.stringify(definition.tools ?? "(all)")}`);
}

const reviewer = await loadSubagentDefinition("reviewer", cwd);
console.log("\nreviewer prompt:", JSON.stringify(reviewer?.prompt));
console.log("reviewer source ends with:", reviewer?.source?.slice(cwd.length));

// What a supervisor with read_file and write_file would hand the reviewer. No model is called.
const tool = (name: string): CustomTool => ({
  name,
  description: `${name} in the repository`,
  inputSchema: { type: "object", properties: { path: { type: "string" } } },
  handler: async () => `${name}: ok`,
});
const options = agentOptionsFromDefinition(reviewer!, { tools: [tool("read_file"), tool("write_file")] });
console.log("reviewer's custom tools:", options.tools?.map((t) => t.name).join(", "));
console.log("reviewer's withheld builtins:", options.withheldBuiltinTools?.join(", "));

// A field the loader does not know stops every read of the folder.
writeFileSync(join(agentsDir, "broken.md"), "---\ndescription: Old file.\npriority: high\n---\nBody.");
try {
  await discoverSubagents(cwd);
} catch (error) {
  const { code, message } = error as { code: string; message: string };
  console.log(`\n${code}: ${message}`);
}
