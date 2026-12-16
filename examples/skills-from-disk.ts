import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";
import { explainSkills } from "loopzero-sdk/skills";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Write four skills into .loopzero/skills/ of the current folder.
const cwd = process.cwd();
function writeSkill(name: string, skillMd: string) {
  mkdirSync(join(cwd, ".loopzero", "skills", name), { recursive: true });
  writeFileSync(join(cwd, ".loopzero", "skills", name, "SKILL.md"), skillMd);
}
writeSkill("release", [
  "---",
  "name: release",
  "description: Cut a release of this project, from the changelog to the tag.",
  "category: delivery",
  "---",
  "1. Run `pnpm test`. Stop if it fails.",
  "2. Move the Unreleased entries in CHANGELOG.md under the new version.",
].join("\n"));
writeSkill("pdf-report", "---\nname: pdf-report\ndescription: Turn a table of results into a PDF report.\n---\nUse the template.\n");
writeSkill("internal-audit", "---\nname: internal-audit\ndescription: Only the application runs this one.\ndisable-model-invocation: true\n---\nBody.\n");
writeSkill("broken", "---\nname: broken\n---\nThis skill has no description.\n");

// A local model that answers once, so the run is offline and we can read the request it got.
const model = await startScriptedModelServer({ steps: [{ text: "ok" }] });
const agent = await Agent.create({
  apiKey: "offline-scripted-model",
  model: model.model,
  local: { cwd, settingSources: ["project"] },
});

console.log("agent.skills.list():", (await agent.skills?.list())?.map((s) => s.name).join(", "));
const run = await agent.send("Prepare the release notes.");
await run.wait();

const systemPrompt = String(model.requests[0]?.messages.find((m) => m.role === "system")?.content);
console.log("\nThe model saw:");
console.log(systemPrompt.match(/<skills>[\s\S]*?<\/skills>/)?.[0]);

const report = await explainSkills({ cwd, settingSources: ["project"] });
console.log("\nexplainSkills():");
console.log("  roots:  ", report.roots.map((r) => `${r.kind} ${r.dir.replace(cwd, ".")}`).join(", "));
console.log("  loaded: ", report.loaded.map((s) => s.name).join(", "));
for (const bad of report.invalid) console.log(`  invalid: ${bad.name} (${bad.code}) ${bad.message}`);

model.assertConsumed();
await agent.dispose?.();
await model.close();
