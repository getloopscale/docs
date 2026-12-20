import { Agent, type CustomTool } from "loopzero-sdk";

const events: string[] = [];

const clock: CustomTool = {
  name: "get_time",
  description: "Return the current time in a city.",
  inputSchema: { type: "object", properties: { city: { type: "string" } }, required: ["city"] },
  handler: (input) => `12:00 in ${(input as { city: string }).city}`,
};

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
