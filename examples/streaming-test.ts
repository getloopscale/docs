import assert from "node:assert/strict";
import { Agent, type CustomTool, type Run } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Scripted model: this example is a test of streaming code, so a local server plays the model
// with fixed replies and the assertions can compare exact output.

// The code under test: it turns a run into the lines a terminal UI would print.
async function render(run: Run): Promise<string[]> {
  const lines: string[] = [];
  let text = "";
  for await (const event of run.events()) {
    if (event.kind === "delta") {
      if (event.update.type === "text-delta") text += event.update.text;
      if (event.update.type === "tool-call-started") lines.push(`tool ${event.update.toolCall.name}`);
      continue;
    }
    const message = event.message;
    if (message.type === "assistant") {
      if (!event.textAlreadyStreamed) {
        for (const block of message.message.content) if (block.type === "text") text += block.text;
      }
      lines.push(`text ${text}`);
      text = "";
    }
    if (message.type === "status" && message.status === "ERROR") lines.push(`error ${message.message ?? ""}`);
  }
  lines.push(`status ${(await run.wait()).status}`);
  return lines;
}

// A tool as a plain object with a JSON Schema for its input.
const lookup: CustomTool = {
  name: "get_forecast",
  description: "Tomorrow's forecast for a city.",
  inputSchema: { type: "object", properties: { city: { type: "string" } }, required: ["city"] },
  handler: async ({ city }) => `${String(city)}: sunny, 24 °C`,
};

// Case 1: the model writes a sentence and calls a tool, then answers.
{
  const model = await startScriptedModelServer({
    steps: [
      { text: "Let me check.", toolCalls: [{ name: "get_forecast", input: { city: "Lisbon" } }] },
      { text: "Sunny, 24 °C." },
    ],
  });
  const agent = await Agent.create({ apiKey: "test", model: model.model, tools: [lookup], local: { cwd: process.cwd() } });
  const lines = await render(await agent.send("Weather in Lisbon tomorrow?"));
  console.log(lines.join("\n"));
  assert.deepEqual(lines, ["text Let me check.", "tool get_forecast", "text Sunny, 24 °C.", "status finished"]);
  // The second request carried the tool result back to the model.
  assert.equal(model.requests.length, 2);
  model.assertConsumed(); // throws if a scripted step was never requested
  console.log("ok - tool call, then answer\n");
  await agent.dispose();
  await model.close();
}

// Case 2: the provider refuses the request with HTTP 400. The stream ends with an ERROR message.
{
  const model = await startScriptedModelServer({ steps: [{ error: { status: 400 } }] });
  const agent = await Agent.create({ apiKey: "test", model: model.model, local: { cwd: process.cwd() } });
  const run = await agent.send("Hello");
  const lines = await render(run);
  console.log(lines.join("\n"));
  assert.equal(lines.at(-1), "status error");
  assert.equal((await run.wait()).error?.code, "invalid_request");
  model.assertConsumed();
  console.log("ok - provider error");
  await agent.dispose();
  await model.close();
}
