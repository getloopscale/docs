import { Agent, type CustomTool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A local stand-in for the model: it answers with text and a tool call, then with the final text.
// No API key and no network call to a provider.
// Scripted model: this example must run with no model key, so a local server plays the model.
const model = await startScriptedModelServer({
  steps: [
    { text: "Let me check the forecast.", toolCalls: [{ name: "get_forecast", input: { city: "Lisbon" } }] },
    { text: "Lisbon will be sunny, 24 °C." },
  ],
});

// A tool as a plain object with a JSON Schema for its input.
const getForecast: CustomTool = {
  name: "get_forecast",
  description: "Tomorrow's forecast for a city.",
  inputSchema: { type: "object", properties: { city: { type: "string" } }, required: ["city"] },
  handler: async ({ city }) => `${String(city)}: sunny, 24 °C`,
};

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  tools: [getForecast],
  local: { cwd: process.cwd() },
});

const run = await agent.send("What is the weather in Lisbon tomorrow?");

// events() interleaves token deltas and whole messages in the order they happened.
for await (const event of run.events()) {
  if (event.kind === "delta") {
    const update = event.update;
    if (update.type === "text-delta") process.stdout.write(update.text);
    if (update.type === "tool-call-started") {
      console.log(`\n[tool] ${update.toolCall.name} ${JSON.stringify(update.toolCall.args)}`);
    }
    if (update.type === "tool-call-completed") console.log(`[tool] returned ${String(update.toolCall.result)}`);
    continue;
  }

  const message = event.message;
  // The whole assistant message follows its deltas. Print it only if its text was not streamed.
  if (message.type === "assistant" && !event.textAlreadyStreamed) {
    for (const block of message.message.content) if (block.type === "text") process.stdout.write(block.text);
  }
  if (message.type === "status" && message.status === "ERROR") console.error(`\n[error] ${message.message}`);
}

const result = await run.wait();
console.log(`\n[done] status=${result.status} result=${JSON.stringify(result.result)}`);

model.assertConsumed();
await agent.dispose();
await model.close();
