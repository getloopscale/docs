// Needs: a model login (the ChatGPT login in LOOPZERO_AUTH_HOME) and network access.
import { Agent } from "loopzero-sdk";
import { Cache, createLexicalEmbedder } from "loopzero-sdk-cache";

const model = { id: "openai-chatgpt/gpt-6-luna" };

const cache = Cache.semantic({
  embedder: createLexicalEmbedder(), // matches shared words; makes no API call
  threshold: 0.35, //                   how far apart two prompts may be and still match
  ttl: { default: "1h", exclude: /\b(today|now|latest)\b/i },
  namespace: "support",
  modelId: model.id, //                 answers from another model never match
});

const agent = await Agent.create({
  model,
  systemPrompt: "You answer questions about a web app called Acme Notes in one short sentence.",
});

let asked = 0; //   questions that went to agent.send
let retries = 0; // extra agent.send calls after a rate_limit

async function answer(prompt: string): Promise<{ text: string; from: string }> {
  const cached = await cache.consult(prompt);
  if (cached.hit) return { text: cached.response, from: `cache (${cached.source})` };

  asked += 1;
  let result = await (await agent.send(prompt)).wait();
  // A busy provider ends the run with code rate_limit: wait and try again, up to three times.
  for (let attempt = 1; attempt < 4 && result.error?.code === "rate_limit"; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, attempt * 15_000));
    retries += 1;
    result = await (await agent.send(prompt)).wait();
  }
  if (result.status !== "finished" || typeof result.result !== "string") {
    throw new Error(`run ended with status ${result.status}: ${result.error?.code ?? "no text"}`);
  }
  await cache.remember(prompt, result.result);
  return { text: result.result, from: "model" };
}

const questions = [
  "How do I export a note as PDF?",
  "how do I export a note as PDF?", // same words, other case: exact match
  "How do I export my note as a PDF?", // reworded: similar match
  "What changed in the latest release?", // excluded by ttl.exclude: always asks the model
];

let first: string | undefined;
for (const question of questions) {
  const { text, from } = await answer(question);
  first ??= text;
  console.log(`${from.padEnd(16)} ${question}`);
  if (from === "model") console.log(`  a new answer from the model (${text.length > 0 ? "not empty" : "empty"})`);
  else console.log(`  ${text === first ? "the stored answer, word for word" : "another answer"}`);
}

console.log(`agent.send calls: ${asked} of ${questions.length} questions`);
if (retries > 0) console.log(`  plus retries after rate_limit: ${retries}`);
console.log(cache.stats());
await agent.dispose();
