import { Agent } from "loopzero-sdk";
import { type ScriptedStep, startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

const Forecast = z.object({
  city: z.string(),
  celsius: z.number(),
  conditions: z.array(z.string()),
});

const outputCall: ScriptedStep = {
  toolCalls: [{ name: "output", input: { city: "Oslo", celsius: -3, conditions: ["snow", "wind"] } }],
};

async function stream(label: string, steps: ScriptedStep[]) {
  console.log(`--- ${label}`);
  const model = await startScriptedModelServer({ steps });
  for await (const event of Agent.streamObject({
    apiKey: "test",
    model: model.model,
    local: { cwd: process.cwd() },
    schema: Forecast,
    prompt: "What is the weather in Oslo?",
    memory: { enabled: false },
  })) {
    if (event.type === "partial") console.log(`partial #${event.attempt}`, JSON.stringify(event.partial));
    else console.log("complete ", JSON.stringify(event.object), `finishReason=${event.finishReason}`);
  }
  console.log("model calls:", model.requests.length);
  model.assertConsumed();
  await model.close();
}

// 1. The model only calls the `output` tool: no partial event, one complete event.
//    The SDK sends the tool result back, so the model is called a second time.
await stream("tool call only", [outputCall, { text: "Done." }]);

// 2. The model writes a JSON object in its text before the tool call. Each later turn re-reads
//    all the text so far, so the follow-up turn repeats the same partial.
await stream("JSON in the text first", [
  { text: 'Draft: {"city":"Oslo","celsius":-3}', toolCalls: outputCall.toolCalls },
  { text: "Done." },
]);
