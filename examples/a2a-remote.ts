import { A2ATimeoutError, createA2AJsonRpcHandler, createA2ATool } from "loopzero-agents/a2a";

// No model here: this checks the wiring between the tool and the endpoint. `respond` stands in for
// the agent turn and answers with the text it got, so every line of the output is the same on every run.
const endpoint = createA2AJsonRpcHandler({
  authorize: (header) => header === "Bearer translator-token",
  respond: async (text) => {
    if (text === "slow") return new Promise<string>(() => {}); // never answers
    return `received: ${text}`;
  },
  maxBodyBytes: 64 * 1024,
  timeoutMs: 30_000,
});

// `fetchImpl` hands each request straight to the endpoint, so no port is needed.
const fetchImpl = (url: string, init: RequestInit) => endpoint(new Request(url, init));
const tool = (bearer: string, timeoutMs?: number) =>
  createA2ATool({
    url: "https://translator.example.com/a2a",
    name: "ask_translator",
    description: "Ask the translation agent to translate English text into French.",
    protocol: "jsonrpc",
    auth: { bearer },
    timeoutMs,
    fetchImpl,
  });

const askTranslator = tool("translator-token");
console.log("input schema:", JSON.stringify(askTranslator.inputSchema));

// The handler is what the agent loop calls when the model picks the tool.
console.log("tool result:", await askTranslator.handler({ message: "Good morning" }));

// A wrong token: the endpoint answers 401 and the call rejects.
try {
  await tool("wrong").handler({ message: "Good morning" });
} catch (err) {
  console.log("wrong token:", (err as Error).message);
}

// A peer that does not answer within the tool's timeoutMs.
try {
  await tool("translator-token", 1_000).handler({ message: "slow" });
} catch (err) {
  if (err instanceof A2ATimeoutError) console.log("timeout:", err.name, err.peer, err.timeoutMs);
  else console.log("error:", (err as Error).message);
}
