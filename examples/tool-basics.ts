import { Agent, Tool } from "loopzero-sdk";
import { z } from "zod";

const getWeather = Tool.create({
  name: "get_weather",
  description: "Look up the current weather in a given city.",
  inputSchema: z.object({
    city: z.string().describe("City name, e.g. 'Tokyo' or 'Brasília'."),
  }),
  async handler({ city }) {
    // A real tool would call a weather API. Mocked here so the example is self-contained.
    const mock: Record<string, string> = {
      Tokyo: "18°C, cloudy",
      Brasília: "27°C, sunny",
      London: "12°C, raining",
    };
    return mock[city] ?? `No weather data for ${city}.`;
  },
});

const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "Use the get_weather tool when the user asks about weather. Answer in one sentence.",
  tools: [getWeather],
});

const result = await (await agent.send("What's the weather in Tokyo?")).wait();
console.log("Status:", result.status);
console.log("Reply: ", result.result);

await agent.dispose();
