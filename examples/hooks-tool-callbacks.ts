import { Agent, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

const weather = Tool.create({
  name: "get_weather",
  description: "Weather for a city.",
  inputSchema: z.object({ city: z.string() }),
  handler: ({ city }) => {
    if (city === "Atlantis") throw new Error("no station in Atlantis");
    return JSON.stringify({ city, celsius: 21 }); // without outputSchema a handler returns a string
  },
});

// Three calls in one step: one succeeds, one throws, one has arguments that fail the schema.
const model = await startScriptedModelServer({
  steps: [
    {
      toolCalls: [
        { name: "get_weather", input: { city: "Lisbon" } },
        { name: "get_weather", input: { city: "Atlantis" } },
        { name: "get_weather", input: { town: "Paris" } },
      ],
    },
    { text: "Lisbon is 21°C. I could not get the other two." },
  ],
});

const started = new Map<string, string>(); // callId -> city
const lines: string[] = [];
const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  tools: [weather],
  onToolStart: ({ callId, args }) => {
    started.set(callId, JSON.stringify(args));
  },
  onToolEnd: ({ callId, toolName, result }) => {
    lines.push(`end   ${toolName} ${started.get(callId)} -> ${JSON.stringify(result)}`);
  },
  onToolError: ({ callId, toolName, error, attempt }) => {
    lines.push(`error ${toolName} ${started.get(callId)} -> ${error.message.replace(/\s+/g, " ").slice(0, 60)} (attempt ${attempt})`);
    throw new Error("a broken observer does not stop the run");
  },
  onBeforeSend: ({ previousMessageCount }) => {
    if (previousMessageCount >= 4) {
      throw new Error(`This conversation already has ${previousMessageCount} messages. Start a new one.`);
    }
  },
});

const result = await (await agent.send("Weather in Lisbon, Atlantis and Paris?")).wait();
console.log(lines.sort().join("\n"));
console.log("\nstatus:", result.status);

try {
  await agent.send("And tomorrow?");
} catch (error) {
  console.log("second send refused:", (error as Error).message);
}

model.assertConsumed();
await agent.dispose();
await model.close();
