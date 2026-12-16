import { posix } from "node:path";
import { Agent, Plugin, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// The tool to protect. In a real app this would delete the file.
const deleteFile = Tool.create({
  name: "delete_file",
  description: "Delete a file in the workspace.",
  inputSchema: z.object({ path: z.string() }),
  handler: ({ path }) => `deleted ${path}`,
});

// The guard: deletes are allowed under tmp/ only.
const protectData = Plugin.create({
  kind: "general",
  name: "protect-data",
  version: "1.0.0",
  register(ctx) {
    ctx.on("pre_tool_call", (call) => {
      if (call.name !== "delete_file") return undefined;
      // args come from the model: check the type before you trust a value.
      const raw = typeof call.args.path === "string" ? call.args.path : "";
      // A "\" separates folders on Windows, so "tmp/..\data\x" would leave tmp/ there: refuse it.
      // Then resolve "." and "..", so "tmp/../data/x" is checked as "data/x".
      const path = raw.includes("\\") ? "" : posix.normalize(raw);
      if (path.startsWith("tmp/")) return undefined;
      return { block: true, message: `Only files under tmp/ may be deleted, not "${raw}". Ask the user instead.` };
    });
  },
});

// A local model that asks for four deletes in one step, then answers.
const model = await startScriptedModelServer({
  steps: [
    {
      toolCalls: [
        { name: "delete_file", input: { path: "data/customers.db" } },
        { name: "delete_file", input: { path: "tmp/cache.json" } },
        { name: "delete_file", input: { path: "tmp/../data/customers.db" } },
        { name: "delete_file", input: { path: "tmp\\..\\data\\customers.db" } },
      ],
    },
    { text: "I deleted tmp/cache.json. data/customers.db is protected." },
  ],
});

const ran: string[] = [];
const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  tools: [deleteFile],
  plugins: [protectData],
  onToolEnd: ({ toolName, args }) => void ran.push(`${toolName} ${JSON.stringify(args)}`),
});

const run = await agent.send("Clean up the workspace.", {
  onRunEvent: (event) => {
    if (event.type === "permission_denied") console.log(`denied by ${event.source}: ${event.toolName}`);
  },
});
const result = await run.wait();

console.log("handlers that ran:", ran);
console.log("\nWhat the model read back:");
for (const message of model.requests[1]?.messages ?? []) {
  if (message.role === "tool") console.log(`- ${String(message.content)}`);
}
console.log("\nstatus:", result.status);
console.log("reply: ", result.result);

model.assertConsumed();
await agent.dispose();
await model.close();
