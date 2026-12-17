import assert from "node:assert/strict";
import { Agent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Scripted model: the test proves the model is never called, so the server has no steps
// and must have received zero requests when the run ends.
const model = await startScriptedModelServer({ steps: [] });

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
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
console.log("model calls:", model.requests.length);

assert.equal(result.status, "cancelled");
assert.equal(result.tripwire?.processorId, "no-secrets");
assert.equal(model.requests.length, 0);
model.assertConsumed();
await agent.dispose();
await model.close();
