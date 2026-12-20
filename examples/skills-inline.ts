import { Agent, Skill } from "loopzero-sdk";

const shipSkill = Skill.create({
  name: "ship",
  description: "How to deploy this project to production.",
  instructions: "Run the test suite, then `npm run ship`. Never deploy on a red build.",
});

const agent = await Agent.create({
  // Nothing below calls the model, so the key is never sent. It still has to pass the shape check: 16+ characters and "sk-" for openai/ models.
  apiKey: "sk-or-v1-never-sent",
  model: { id: "openai/gpt-4o-mini" },
  skills: { inline: [shipSkill] },
});

const listed = await agent.skills?.list();
console.log("skills:", listed?.map((s) => s.name).join(", "));

const detail = await agent.skills?.get("ship");
console.log("ship description:", detail?.description);
console.log("body loaded?    ", typeof detail?.instructions === "string");

await agent.dispose?.();
