// Needs: OPENROUTER_API_KEY, an OpenRouter key for the model call
import { Agent } from "loopzero-sdk";

const supervisor = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt:
    "You have no translation ability of your own. For ANY translation you MUST delegate to the translator subagent. Never translate yourself. Reply with only its result.",
  agents: {
    translator: {
      description: "Translate a short English phrase into French.",
      prompt: "You translate English to French. Reply with only the French translation, nothing else.",
    },
  },
});

const result = await (await supervisor.send("Translate 'good morning' into French.")).wait();
console.log("Status:", result.status);
console.log("Reply: ", result.result);
if (result.status === "error") console.log("Error: ", result.error?.message);

await supervisor.dispose();
