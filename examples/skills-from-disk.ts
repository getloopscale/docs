import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildSkillsBlock, discoverSkills, explainSkills } from "loopzero-sdk/skills";

// Write four skills into .loopzero/skills/ of a new temporary project folder.
const cwd = mkdtempSync(join(tmpdir(), "skills-from-disk-"));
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

// explainSkills runs the same walk as agent.skills.list() on an agent created with these options.
const report = await explainSkills({ cwd, settingSources: ["project"] });
console.log("explainSkills():");
console.log("  roots:  ", report.roots.map((r) => `${r.kind} ${r.dir.replace(cwd, ".")}`).join(", "));
console.log("  loaded: ", report.loaded.map((s) => s.name).join(", "));
for (const bad of report.invalid) console.log(`  invalid: ${bad.name} (${bad.code}) ${bad.message}`);

// The <skills> block of the system prompt lists only the skills the model may invoke.
console.log("\nThe model's catalog:");
const skills = await discoverSkills(join(cwd, ".loopzero", "skills"));
const visible = skills.filter((s) => !s.disableModelInvocation).sort((a, b) => a.name.localeCompare(b.name));
console.log(buildSkillsBlock(visible));
