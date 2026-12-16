import { Agent, Skill } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Twenty-five skills: more than the default threshold of 20, so search turns on by itself.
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

// A local model that searches, reads the skill it found, then answers.
const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "skill_search", input: { query: "pdf report" } }] },
    { toolCalls: [{ name: "skill_read", input: { name: "pdf-report" } }] },
    { text: "Here is your report." },
  ],
});
const agent = await Agent.create({
  apiKey: "offline-scripted-model",
  model: model.model,
  skills: { inline: skills, search: { alwaysListed: ["runbook-1"] } },
});

const run = await agent.send("Make a PDF of this week's numbers.");
console.log("status:", (await run.wait()).status);

const [first, , last] = model.requests;
const systemPrompt = String(first?.messages.find((m) => m.role === "system")?.content);
const tools = (first?.tools ?? []) as { function?: { name: string } }[];
console.log("\nThe model saw:");
console.log(systemPrompt.match(/<skills>[\s\S]*?<\/skills>/)?.[0]);
console.log("tools:", tools.map((t) => t.function?.name).filter((n) => n?.startsWith("skill")).join(", "));

for (const message of last?.messages ?? []) {
  if (message.role === "tool") console.log("\ntool result:\n" + String(message.content));
}

model.assertConsumed();
await agent.dispose?.();
await model.close();
