import { Agent } from "loopzero-sdk";

const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  inputProcessors: [
    {
      id: "no-secrets",
      processInput: (ctx) => {
        if (/password/i.test(ctx.message)) ctx.abort("blocked: message mentions a password");
      },
    },
  ],
});

const result = await (await agent.send("What is my password?")).wait();

console.log("status:", result.status);
console.log("tripwire:", JSON.stringify(result.tripwire));

await agent.dispose();
