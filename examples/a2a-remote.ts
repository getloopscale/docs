import { createA2AJsonRpcHandler, createA2ATool } from "loopzero-agents/a2a";
import { Agent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A scripted model stands in for both agents' models: three model calls, in order.
const model = await startScriptedModelServer({
  steps: [
    // The caller decides to ask the remote translator.
    { toolCalls: [{ name: "ask_translator", input: { message: "Translate 'good morning' into French." } }] },
    // The translator's own turn.
    { text: "Bonjour." },
    // The caller answers with the translator's reply.
    { text: "In French, 'good morning' is 'Bonjour'." },
  ],
});

// The remote side: an agent behind an A2A JSON-RPC endpoint.
const translator = await Agent.create({ apiKey: "test", model: model.model, systemPrompt: "You translate." });
const endpoint = createA2AJsonRpcHandler({
  authorize: (header) => header === "Bearer translator-token",
  respond: async (text, signal) => {
    const run = await translator.send(text, { signal });
    return (await run.wait()).result ?? "";
  },
  maxBodyBytes: 64 * 1024,
  timeoutMs: 30_000,
});

// The calling side: the remote agent is one tool. `fetchImpl` hands the request to the endpoint
// directly; without it the tool uses the global fetch against `url`.
const askTranslator = createA2ATool({
  url: "https://translator.example.com/a2a",
  name: "ask_translator",
  description: "Ask the translation agent to translate a sentence.",
  protocol: "jsonrpc",
  auth: { bearer: "translator-token" },
  timeoutMs: 20_000,
  fetchImpl: (url, init) => endpoint(new Request(url, init)),
});

const caller = await Agent.create({ apiKey: "test", model: model.model, tools: [askTranslator] });
const result = await (await caller.send("How do you say good morning in French?")).wait();

console.log("status:", result.status);
console.log("answer:", result.result);
console.log("the translator's model saw:", JSON.stringify(model.requests[1]?.messages.at(-1)));
console.log("the tool result the caller saw:", JSON.stringify(model.requests[2]?.messages.at(-1)?.content));

model.assertConsumed();
await caller.dispose();
await translator.dispose();
await model.close();
