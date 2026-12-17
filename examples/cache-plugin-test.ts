import { Agent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { Cache, createLexicalEmbedder } from "loopzero-sdk-cache";

// Scripted model: the test reads the exact request the agent sent on a cache hit, which only a local server records.
const model = await startScriptedModelServer({
  steps: [{ text: "Run `npm run ship`." }, { text: "Use `npm run ship` from the repository root." }],
});

const cache = Cache.semantic({ embedder: createLexicalEmbedder(), modelId: "scripted" });
const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  plugins: [cache.asPlugin()],
});

// Turn 1: a miss. The reply is stored after the run ends, in the background.
const first = await (await agent.send("How do I deploy?")).wait();
console.log("turn 1 reply:", first.result);
console.log("entries right after wait():", cache.stats().entries);
await new Promise((resolve) => setTimeout(resolve, 50));
console.log("entries 50 ms later:       ", cache.stats().entries);

// Turn 2: the same prompt is a kv hit. The model is still called, with the cached answer in front of the prompt.
const second = await (await agent.send("How do I deploy?")).wait();
console.log("turn 2 reply:", second.result);
console.log("model calls: ", model.requests.length);

const sent = model.requests[1]?.messages.filter((m) => m.role === "user").at(-1);
console.log("\nturn 2 user message as the model received it:");
console.log(String(sent?.content));

const s = cache.stats();
console.log(`\nkvHits=${s.kvHits} semanticHits=${s.semanticHits} misses=${s.misses}`);

model.assertConsumed();
await agent.dispose?.();
await model.close();
