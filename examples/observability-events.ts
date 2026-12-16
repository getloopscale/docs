import { Agent, Tool, type RunEvent, type SDKMessage } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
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

// A local model that calls both tools in one turn, then answers. No real model is called.
const model = await startScriptedModelServer({
  steps: [
    {
      toolCalls: [
        { name: "get_time", input: { city: "Paris" } },
        { name: "delete_file", input: { path: "notes.txt" } },
      ],
    },
    { text: "It is noon in Paris. I was not allowed to delete the file." },
  ],
});

const agent = await Agent.create({ apiKey: "test", model: model.model, tools: [getTime, deleteFile] });

const events: RunEvent[] = [];
const run = await agent.send("What time is it in Paris? Then delete notes.txt.", {
  activeTools: ["get_time"], // delete_file is registered but not allowed in this run
  onRunEvent: (event) => {
    events.push(event);
    if (event.type === "tool_progress") throw new Error("a broken sink"); // swallowed by the SDK
  },
});

const messages: SDKMessage[] = [];
for await (const message of run.stream()) messages.push(message);
const result = await run.wait();

// Post-run events, such as compaction_fallback, can arrive after wait() resolves.
// dispose() waits for that post-run work, so every event is in by the time it returns.
await agent.dispose();

console.log("status:", result.status);
console.log("events:");
for (const event of events) {
  switch (event.type) {
    case "tool_progress":
      console.log(`  tool_progress      ${event.toolName}`);
      break;
    case "permission_denied":
      console.log(`  permission_denied  ${event.toolName} (source: ${event.source}): ${event.message}`);
      break;
    case "compaction_fallback":
      console.log(`  compaction_fallback ${event.model}, budgeting against ${event.window} tokens`);
      break;
    default:
      console.log(`  ${event.type}`);
  }
}

// toolCallId is the call_id of the matching tool_call message in run.stream().
const progress = events.find((e) => e.type === "tool_progress");
const callIds = messages.flatMap((m) => (m.type === "tool_call" ? [m.call_id] : []));
console.log("tool_progress.toolCallId is a tool_call call_id:", progress !== undefined && callIds.includes(progress.toolCallId));

model.assertConsumed();
await model.close();
