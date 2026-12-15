import { Agent } from "loopzero-sdk";

const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You are a concise storyteller.",
});

const run = await agent.send("Tell me a two-sentence story about a curious robot.");

for await (const msg of run.stream()) {
  switch (msg.type) {
    case "assistant":
      for (const block of msg.message.content) {
        if (block.type === "text") process.stdout.write(block.text);
        else if (block.type === "tool_use") console.log(`\n[tool_use] ${block.name}`);
      }
      break;
    case "tool_call":
      console.log(`\n[calling tool] ${msg.name}`);
      break;
    default:
      break; // "system" | "user" | "thinking" | "status" | … — ignored here.
  }
}

// After the stream drains, wait() resolves to the terminal RunResult.
const result = await run.wait();
console.log(`\n\n[done] status=${result.status}`);

await agent.dispose();
