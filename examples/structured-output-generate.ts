// Scripted model: the test reads the exact request the structuring step sends, which a real provider does not expose.
import { Agent, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

const lookup = Tool.create({
  name: "lookup_product",
  description: "Look up price and stock for a SKU.",
  inputSchema: z.object({ sku: z.string() }),
  handler: ({ sku }) => `${sku}: 39.50 EUR, 12 in stock`,
});

const server = await startScriptedModelServer({
  steps: [
    // The agent's run: call the tool, then answer in text.
    { toolCalls: [{ name: "lookup_product", input: { sku: "KT-100" } }] },
    { text: "The KT-100 kettle costs 39.50 EUR and is in stock." },
    // The structuring step: fill the schema through the `output` tool.
    { toolCalls: [{ name: "output", input: { sku: "KT-100", price: 39.5, inStock: true } }] },
  ],
});

const agent = await Agent.create({
  apiKey: "test",
  model: server.model,
  systemPrompt: "You answer questions about the shop's catalog.",
  tools: [lookup],
  memory: { enabled: false },
});

const { object } = await agent.generate("How much is the KT-100 kettle?", {
  output: z.object({ sku: z.string(), price: z.number(), inStock: z.boolean() }),
});
console.log("object:", object);

const structuring = server.requests[2];
const tools = (structuring?.tools as Array<{ function: { name: string } }>).map((t) => t.function.name);
console.log("tools:", tools.join(", "));
for (const m of structuring?.messages ?? []) console.log(m.role.padEnd(7), JSON.stringify(m.content));

server.assertConsumed();
await agent.dispose();
await server.close();
