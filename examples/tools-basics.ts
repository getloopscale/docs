import { Agent, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// 1. Define the tool: a name, a description, a Zod input schema and a handler.
const getWeather = Tool.create({
  name: "get_weather",
  description: "Look up the current weather in a city.",
  inputSchema: z.object({
    city: z.string().describe("City name, for example 'Tokyo'."),
  }),
  async handler({ city }) {
    // A real tool would call a weather API. Fixed data keeps the example offline.
    const weather: Record<string, string> = { Tokyo: "18°C, cloudy", Lisbon: "24°C, sunny" };
    return weather[city] ?? `No weather data for ${city}.`;
  },
});

// 2. A local model that plays two turns: it calls the tool, then answers.
//    Replace `apiKey` and `model` with a real provider to run it against a model.
const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "get_weather", input: { city: "Tokyo" } }] },
    { text: "It is 18°C and cloudy in Tokyo." },
  ],
});

// 3. Give the tool to the agent. The hooks only observe; they print each call.
const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  systemPrompt: "Use get_weather when the user asks about the weather.",
  tools: [getWeather],
  onToolStart: (e) => console.log(`onToolStart  ${e.toolName} ${JSON.stringify(e.args)}`),
  onToolEnd: (e) => console.log(`onToolEnd    ${e.toolName} -> ${JSON.stringify(e.result)}`),
});

// 4. Send a message. send() runs the whole loop: model -> tool -> model -> reply.
const result = await (await agent.send("What's the weather in Tokyo?")).wait();
console.log("status:", result.status);
console.log("reply: ", result.result);

// What the model received: the tool's JSON Schema on the first request,
// and the tool result on the second.
const firstRequest = model.requests[0]?.body as { tools?: Array<{ function: unknown }> };
console.log("\nTool declared to the model:");
console.log(JSON.stringify(firstRequest.tools?.[0]?.function, null, 2));
const toolMessage = model.requests[1]?.messages.find((m) => m.role === "tool");
console.log("\nTool result sent back:", JSON.stringify(toolMessage?.content));

model.assertConsumed();
await agent.dispose();
await model.close();
