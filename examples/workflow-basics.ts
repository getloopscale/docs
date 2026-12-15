import { Agent } from "loopzero-sdk";
import { Workflow, agentStep, fn } from "loopzero-sdk/workflow";

const writer = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You write exactly one concise, factual sentence. No preamble.",
});

const factPipeline = Workflow.create({ name: "topic-fact" })
  // Step 1 — a pure function normalizes the input to a clean topic string (no LLM).
  .then(fn("normalize", (input: { topic: string }) => input.topic.trim().toLowerCase()))
  // Step 2 — an agent step turns the normalized topic into a one-sentence fact. Workflow state
  // flows untyped between steps, so the renderer receives `unknown` — coerce it with String().
  .then(agentStep("write", writer, (topic) => `Write a one-sentence fact about ${String(topic)}.`))
  .commit();

const run = await factPipeline.run({ topic: "  The Moon  " });

console.log("Status:", run.status);
console.log("Output:", run.output);

await writer.dispose();
