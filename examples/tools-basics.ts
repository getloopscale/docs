import { Tool, checkToolName } from "loopzero-sdk";
import { z } from "zod";

// Check a tool on its own, the way a unit test would. Nothing here calls a model.

const weather: Record<string, string> = { tokyo: "18°C, cloudy", lisbon: "24°C, sunny" };
const getWeather = Tool.create({
  name: "get_weather",
  description: "Look up the current weather in a city.",
  inputSchema: z.object({
    city: z.string().describe("City name, for example 'Tokyo'."),
  }),
  async handler({ city }) {
    const key = Object.keys(weather).find((name) => city.toLowerCase().startsWith(name));
    return key ? weather[key] : `No weather data for ${city}.`;
  },
});

// 1. The JSON Schema the model reads. Tool.create converted it from the Zod schema.
console.log("Tool declared to the model:");
console.log(JSON.stringify({ name: getWeather.name, description: getWeather.description, parameters: getWeather.inputSchema }, null, 2));

// 2. Call the handler the way the agent loop does: with the model's arguments as a plain object.
console.log("\nhandler({ city: 'Tokyo' }) ->", JSON.stringify(await getWeather.handler({ city: "Tokyo" })));
console.log("handler({ city: 'Oslo' })  ->", JSON.stringify(await getWeather.handler({ city: "Oslo" })));

// 3. Arguments that do not match the schema throw a ZodError before your code runs.
try {
  await getWeather.handler({ city: 42 } as never);
} catch (error) {
  const issue = (error as { issues: Array<{ path: string[]; message: string }> }).issues[0];
  console.log(`handler({ city: 42 })      -> ${(error as Error).name}: ${issue?.path.join(".")}: ${issue?.message}`);
}

// 4. Check a tool name without building an agent.
for (const name of ["get_weather", "get weather", "shell"]) {
  const check = checkToolName(name);
  console.log(`checkToolName(${JSON.stringify(name)}) ->`, check.ok ? "ok" : check.code);
}
