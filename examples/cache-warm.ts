import { Agent } from "loopzero-sdk";
import { Cache, createLexicalEmbedder } from "loopzero-sdk-cache";

const model = { id: "openai-chatgpt/gpt-6-luna" };

const cache = Cache.semantic({
  embedder: createLexicalEmbedder(), // matches shared words; makes no API call
  threshold: 0.35, //                   how far apart two prompts may be and still match
  namespace: "support",
  modelId: model.id, //                 answers from another model never match
});

const agent = await Agent.create({
  model,
  systemPrompt: "You answer questions about a web app called Acme Notes in one short sentence.",
});

// Warm the cache with answers you have already approved, for example from your FAQ.
await cache.remember("How do I export a note as PDF?", "Open the note, choose Share, then Export as PDF.");
await cache.remember("How do I delete a notebook?", "Right-click the notebook and choose Delete.");

let sends = 0; // how many times the agent was called

async function answer(prompt: string): Promise<{ text: string; from: string }> {
  const cached = await cache.consult(prompt);
  if (cached.hit) return { text: cached.response, from: `cache (${cached.source})` };

  sends += 1; // only a miss reaches the model
  const result = await (await agent.send(prompt)).wait();
  if (result.status !== "finished" || typeof result.result !== "string") {
    throw new Error(`run ended with status ${result.status}: ${result.error?.code ?? "no text"}`);
  }
  await cache.remember(prompt, result.result);
  return { text: result.result, from: "model" };
}

const questions = [
  "how do I export a note as PDF?", // same words, other case: exact match
  "How do I export my note as a PDF?", // reworded: similar match
  "How do I delete a notebook?", // exact match
];

for (const question of questions) {
  const { text, from } = await answer(question);
  console.log(`${from.padEnd(16)} ${question}`);
  console.log(`  ${text}`);
}

console.log(`agent.send calls: ${sends} of ${questions.length} questions`);
console.log(cache.stats());
await agent.dispose();
