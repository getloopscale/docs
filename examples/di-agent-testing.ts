// Scripted model: this example tests request-scoped agent wiring offline, so each model reply is fixed in advance.
import { Agent, type SDKAgent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { createAgentBoundary } from "loopzero-di-agent";

// Two requests, so two scripted replies, used in order.
const model = await startScriptedModelServer({
  steps: [{ text: "Hello Ada." }, { text: "Hello Linus." }],
});

const built: SDKAgent[] = [];
const boundary = createAgentBoundary({
  // The seed is whatever identifies the request. Here: the user's name.
  factory: async (user: string) => {
    const agent = await Agent.create({
      apiKey: "test",
      model: model.model,
      systemPrompt: `You are the assistant of ${user}.`,
    });
    built.push(agent);
    return agent;
  },
});

async function handle(user: string, message: string): Promise<string> {
  return boundary.withAgent(user, async (agent) => {
    const run = await agent.send(message);
    return String((await run.wait()).result);
  });
}

console.log("reply 1:", await handle("Ada", "Say hello."));
console.log("reply 2:", await handle("Linus", "Say hello."));

// Each request built its own agent from its own seed.
console.log("agents built:", built.length, "| same agent twice:", built[0] === built[1]);
for (const [i, request] of model.requests.entries()) {
  const system = request.messages.find((m) => m.role === "system")?.content;
  console.log(`request ${i + 1} system prompt names:`, String(system).match(/assistant of (\w+)/)?.[1]);
}

// withAgent disposed each agent when its work settled.
try {
  await built[0]!.send("Still there?");
} catch (error) {
  console.log("send after the request ended:", (error as Error).name);
}

model.assertConsumed();
await model.close();
