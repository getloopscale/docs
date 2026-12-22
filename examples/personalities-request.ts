// Scripted model: the page shows the exact request the SDK builds, which only a recorded request can show.
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// Cast so the types line up when your project's zod types differ from the ones the SDK was built with.
type ToolInputSchema = Parameters<typeof Tool.create>[0]["inputSchema"];
const orderInput = z.object({ order: z.number() }) as unknown as ToolInputSchema;

// A throwaway project with one personality that allows a single tool.
const cwd = await mkdtemp(join(tmpdir(), "personalities-request-"));
// The agent also reads ~/.loopzero/personalities/. Point HOME at an empty folder so files in your
// real home folder cannot change the output.
process.env.HOME = await mkdtemp(join(tmpdir(), "home-"));
await mkdir(join(cwd, ".loopzero", "personalities"), { recursive: true });
await writeFile(
  join(cwd, ".loopzero", "personalities", "read-only.md"),
  "---\nname: read-only\ntools: [lookup_order]\n---\nYou may look orders up. You may not change them.\n",
);

const lookupOrder = Tool.create({
  name: "lookup_order",
  description: "Look up an order by its number.",
  inputSchema: orderInput,
  handler: (input) => JSON.stringify({ order: (input as { order: number }).order, status: "shipped" }),
});
const refundOrder = Tool.create({
  name: "refund_order",
  description: "Refund an order by its number.",
  inputSchema: orderInput,
  handler: (input) => `order ${(input as { order: number }).order} refunded`,
});

// A local model server that answers three turns and records each POST to its chat completions path.
const server = await startScriptedModelServer({ steps: [{ text: "one" }, { text: "two" }, { text: "three" }] });

const agent = await Agent.create({
  model: server.model,
  systemPrompt: "You answer questions about Acme orders.",
  tools: [lookupOrder, refundOrder],
  local: { cwd, sessionDir: join(cwd, "sessions") }, // keep transcripts in the temporary folder
});

function show(label: string, index: number) {
  const request = server.requests[index];
  console.log(`== ${label}`);
  for (const message of request.messages) console.log(`${message.role.padEnd(9)} ${JSON.stringify(message.content)}`);
  const tools = (request.tools as Array<{ function: { name: string } }> | undefined) ?? [];
  console.log(`tools     ${tools.map((tool) => tool.function.name).join(", ") || "(none)"}\n`);
}

await (await agent.send("Where is order 7?")).wait();
show("before the switch", 0);

await agent.usePersonality?.("read-only");
await (await agent.send("Refund order 7.")).wait();
show("read-only", 1);

await agent.usePersonality?.("none");
await (await agent.send("And now?")).wait();
show("cleared", 2);

server.assertConsumed(); // throws if a scripted turn was not used
await agent.dispose?.();
await server.close();
