import { Agent, Tool } from "loopzero-sdk";
import { z } from "zod";

// Agent.create checks the toolSearch settings before any request: a malformed one throws.
// Nothing here calls a model, and no key is needed.
const small = ["get_weather", "get_time"].map((name) =>
  Tool.create({ name, description: `${name} in a city.`, inputSchema: z.object({}), handler: () => "ok" }),
);
const settings: Array<[string, unknown]> = [
  ["mode: 'x'", { mode: "x" }],
  ["threshold: -1", { threshold: -1 }],
  ["maxResults: 0", { maxResults: 0 }],
  ["alwaysLoaded: 'get_time'", { alwaysLoaded: "get_time" }],
];
for (const [label, toolSearch] of settings) {
  try {
    const agent = await Agent.create({ model: { id: "openai/gpt-4o-mini" }, tools: small, toolSearch: toolSearch as never });
    console.log(`${label.padEnd(26)} accepted`);
    await agent.dispose();
  } catch (error) {
    const e = error as Error & { code?: string };
    console.log(`${label.padEnd(26)} ${e.name} ${e.code}: ${e.message}`);
  }
}
