// Needs: an OpenAI API key in OPENAI_API_KEY
import { Agent, Tool, type RunEvent, type SDKMessage } from "loopzero-sdk";
import { z } from "zod";

const getTime = Tool.create({
  name: "get_time",
  description: "The current time in a city.",
  inputSchema: z.object({ city: z.string() }),
  handler: async ({ city }) => `12:00 in ${city}`,
});
const deleteFile = Tool.create({
  name: "delete_file",
  description: "Delete a file.",
  inputSchema: z.object({ path: z.string() }),
  handler: async () => "deleted",
});

const agent = await Agent.create({
  apiKey: process.env.OPENAI_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "Always call every tool the user asks for, in the same turn, before you answer.",
  tools: [getTime, deleteFile],
});

const events: RunEvent[] = [];
const run = await agent.send(
  "Call get_time with city Paris and delete_file with path notes.txt, both now, then tell me what happened.",
  {
    activeTools: ["get_time"], // delete_file is registered, so the model sees it, but this send refuses it
    onRunEvent: (event) => {
      events.push(event);
      if (event.type === "tool_progress") throw new Error("a broken sink"); // swallowed by the SDK
    },
  },
);

const messages: SDKMessage[] = [];
for await (const message of run.stream()) messages.push(message);
const result = await run.wait();

// Post-run events, such as compaction_fallback, can arrive after wait() resolves.
// dispose() waits for that post-run work, so every event is in by the time it returns.
await agent.dispose();

console.log("status:", result.status);

const denied = events.filter((e) => e.type === "permission_denied");
for (const event of new Map(denied.map((e) => [e.toolName, e])).values()) {
  console.log(`permission_denied: ${event.toolName} (source: ${event.source}): ${event.message}`);
}
const progress = events.filter((e) => e.type === "tool_progress");
console.log("tool_progress for:", [...new Set(progress.map((e) => e.toolName))].join(", "));

// toolCallId is the call_id of the matching tool_call message in run.stream().
const callIds = new Set(messages.flatMap((m) => (m.type === "tool_call" ? [m.call_id] : [])));
console.log("every toolCallId is a tool_call call_id:", [...denied, ...progress].every((e) => callIds.has(e.toolCallId)));

// The refused call is in the transcript too: its last tool_call message has status error.
const refused = messages.findLast((m) => m.type === "tool_call" && m.name === "delete_file");
console.log("delete_file tool_call status:", refused?.type === "tool_call" ? refused.status : "none");
