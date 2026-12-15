import { Agent } from "loopzero-sdk";

// Dynamic instructions: the system prompt is computed per send from context.
const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: (ctx) =>
    `You are a terse assistant. Answer in exactly one sentence. The user asked: "${ctx.userMessage}".`,
});

const dynamic = await (await agent.send("What is TypeScript?")).wait();
console.log("Dynamic:  ", dynamic.result);

// Per-send override: a string that wins over the resolver for this send only.
const override = await (
  await agent.send("What is TypeScript?", { systemPrompt: "Reply as a pirate, in one sentence." })
).wait();
console.log("Override: ", override.result);

await agent.dispose();
