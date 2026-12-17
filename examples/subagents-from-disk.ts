// Scripted model: the local server answers in a fixed order, so the run is offline and prints the same thing each time.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, type CustomTool } from "loopzero-sdk";
import { discoverSubagents } from "loopzero-sdk/subagents-loader";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A fresh project folder, so the example never touches your own .loopzero/agents/.
const cwd = mkdtempSync(join(tmpdir(), "subagents-from-disk-"));
process.chdir(cwd); // a delegated child reads project files from process.cwd()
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
for (const [name, definition] of Object.entries(await discoverSubagents(cwd))) {
  console.log(`  ${name}: model=${JSON.stringify(definition.model ?? "(inherit)")} tools=${JSON.stringify(definition.tools ?? "(all)")}`);
}

// The supervisor's own tools. The reviewer's whitelist picks read_file from them.
const tool = (name: string): CustomTool => ({
  name,
  description: `${name} in the repository`,
  inputSchema: { type: "object", properties: { path: { type: "string" } } },
  handler: async () => `${name}: ok`,
});

const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "reviewer", input: { input: "Review src/cart.ts" } }] },
    { text: "Line 12 divides by the item count, which can be 0." },
    { text: "The reviewer found one bug: a division by zero on line 12." },
  ],
});
const supervisor = await Agent.create({
  agentId: "lead",
  apiKey: "test",
  model: model.model,
  tools: [tool("read_file"), tool("write_file")],
  local: { cwd, settingSources: ["project"] },
});

const result = await (await supervisor.send("Review my change to src/cart.ts")).wait();
const names = (request: (typeof model.requests)[number] | undefined) =>
  (request?.tools as { function: { name: string } }[] | undefined)?.map((t) => t.function.name).join(", ");
console.log("\nSupervisor tools:", names(model.requests[0]));
console.log("Reviewer tools:  ", names(model.requests[1]));
console.log("Reply:", result.result);

const description = await Agent.describe("lead");
console.log("\nAgent.describe().subagents:", description.subagents.map((s) => s.name).join(", "));

// A field the loader does not know stops the agent from starting.
writeFileSync(join(agentsDir, "broken.md"), "---\ndescription: Old file.\npriority: high\n---\nBody.");
try {
  await discoverSubagents(cwd);
} catch (error) {
  const { code, message } = error as { code: string; message: string };
  console.log(`\n${code}: ${message}`);
}

model.assertConsumed();
await supervisor.dispose();
await model.close();
