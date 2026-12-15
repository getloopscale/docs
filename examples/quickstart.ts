import { Agent } from "loopzero-sdk";

const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You are a concise assistant.",
});

const run = await agent.send("What is an AI agent? Answer for a developer.");
console.log((await run.wait()).result);

await agent.dispose();
