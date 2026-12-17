import { Skill, SkillReadTool, SkillSearchTool } from "loopzero-sdk";

// Twenty-five skills: more than the default threshold of 20, so an agent given them with `skills.search` set turns search on.
const skills = Array.from({ length: 24 }, (_, i) =>
  Skill.create({
    name: `runbook-${i + 1}`,
    description: `Runbook ${i + 1} for the on-call rotation.`,
    instructions: `Steps for runbook ${i + 1}.`,
  }),
);
skills.push(
  Skill.create({
    name: "pdf-report",
    description: "Turn a table of results into a PDF report.",
    instructions: "Render the table with the report template, then export it as PDF.",
    references: { "template.md": "# Weekly report\n| metric | value |" },
  }),
);

// The two tools the agent adds when search turns on. Calling them directly, as the model would,
// shows what the model gets back without a model call.
const search = SkillSearchTool.create(skills);
const read = SkillReadTool.create(skills);
console.log("tools:", [search.name, read.name].join(", "));

for (const [tool, input] of [
  [search, { query: "pdf report" }],
  [read, { name: "pdf-report" }],
] as const) {
  console.log(`\n${tool.name}(${JSON.stringify(input)}):\n${await tool.handler(input)}`);
}
