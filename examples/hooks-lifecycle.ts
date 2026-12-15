import { Agent, Tool } from "loopzero-sdk";
import { z } from "zod";

const events: string[] = [];

const clock = Tool.create({
  name: "get_time",
  description: "Return the current time in a city.",
  inputSchema: z.object({ city: z.string() }),
  handler: ({ city }) => `12:00 in ${city}`,
});

const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You MUST call get_time for any time question. Answer in one line.",
  tools: [clock],
  onToolStart: ({ toolName }) => void events.push(`onToolStart:${toolName}`),
  onToolEnd: ({ toolName, durationMs }) => void events.push(`onToolEnd:${toolName}(${durationMs >= 0 ? "ok" : "?"})`),
  onToolError: ({ toolName }) => void events.push(`onToolError:${toolName}`),
});

const result = await (await agent.send("What time is it in Tokyo?")).wait();
console.log("hooks fired:", events.join(" -> "));
console.log("status:     ", result.status);

await agent.dispose();
