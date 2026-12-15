import { Agent } from "loopzero-sdk";
import { humanizeModelName, parseModelId, resolveModelCapabilities } from "loopzero-sdk/models";

const apiKey = process.env.OPENROUTER_API_KEY;

// 1. Inspect any model id — offline, pure, no network.
const inspectId = "anthropic/claude-3-5-sonnet";
const { provider, name } = parseModelId(inspectId);
const caps = resolveModelCapabilities(inspectId);
console.log(`Inspect:  ${humanizeModelName(inspectId)}`);
console.log(`Provider: ${provider}  ·  name: ${name}`);
console.log(`Context:  ${caps.maxContextTokens} tokens  ·  tools: ${caps.supportsToolUse}  ·  vision: ${caps.supportsVision}`);

// 2. Run an agent. The `vendor/model` id + your key route to the provider
//    (here OpenRouter routes `openai/…`).
const agent = await Agent.create({
  apiKey,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You are concise.",
});
const result = await (await agent.send("Name three popular LLM providers, comma-separated.")).wait();
console.log(`\nReply:    ${result.result}`);

await agent.dispose();
