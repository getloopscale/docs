import { Agent, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// What we want back: a typed quote for one product.
const Quote = z.object({
  sku: z.string(),
  price: z.number().describe("Unit price in major units, for example 39.5"),
  currency: z.string().length(3).describe("ISO 4217 code"),
  inStock: z.boolean(),
});

const lookup = Tool.create({
  name: "lookup_product",
  description: "Look up price and stock for a SKU.",
  inputSchema: z.object({ sku: z.string() }),
  handler: ({ sku }) => `${sku}: 39.50 EUR, 12 in stock`,
});

// A scripted model stands in for a real one: three model calls, in order.
const model = await startScriptedModelServer({
  steps: [
    // Phase 1, the agent's own loop: call the tool, then answer in text.
    { toolCalls: [{ name: "lookup_product", input: { sku: "KT-100" } }] },
    { text: "The KT-100 kettle costs 39.50 EUR and is in stock." },
    // Phase 2, the structuring step: fill the schema through the `output` tool.
    { toolCalls: [{ name: "output", input: { sku: "KT-100", price: 39.5, currency: "EUR", inStock: true } }] },
  ],
});

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  systemPrompt: "You answer questions about the shop's catalog.",
  tools: [lookup],
});

const { object, result, raw, usage } = await agent.generate("How much is the KT-100 kettle?", {
  output: Quote,
});

// `object` is typed from the schema: { sku: string; price: number; currency: string; inStock: boolean }
console.log("object:   ", object);
console.log("price + 1:", object.price + 1);
console.log("raw equals object:", JSON.stringify(raw) === JSON.stringify(object));
console.log("phase 1 status:", result.status);
console.log("phase 1 answer:", result.result);
console.log("phase 1 tokens:", result.usage?.inputTokens, "in /", result.usage?.outputTokens, "out");
console.log("phase 2 tokens:", usage.inputTokens, "in /", usage.outputTokens, "out");

// What the structuring request looked like.
const structuring = model.requests[2];
const tools = (structuring?.tools as Array<{ function: { name: string } }>).map((t) => t.function.name);
console.log("\nstructuring request");
console.log("  tools: ", tools.join(", "));
for (const m of structuring?.messages ?? []) console.log(`  ${m.role.padEnd(7)}`, JSON.stringify(m.content));

model.assertConsumed();
await agent.dispose();
await model.close();
