import { Tool } from "loopzero-sdk";
import { Eval, Scorers } from "loopzero-sdk/eval";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

const lookupOrder = Tool.create({
  name: "lookup_order",
  description: "Look up an order by its number.",
  inputSchema: z.object({ id: z.number() }),
  handler: ({ id }) => {
    if (id === 0) throw new Error("There is no order 0.");
    return `Order ${id}: shipped`;
  },
});

// The scripted model first calls the tool with a wrong id, then with the right one, then answers.
const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "lookup_order", input: { id: 0 } }] },
    { toolCalls: [{ name: "lookup_order", input: { id: 42 } }] },
    { text: "Order 42 has shipped." },
  ],
});

const run = await Eval.create({
  name: "order-status",
  dataset: [
    {
      input: "Where is order 42?",
      expected: {
        toolCalls: [{ name: "lookup_order", input: { id: 42 } }],
        trajectory: ["lookup_order"],
      },
    },
  ],
  scorers: [
    Scorers.toolCallAccuracy(),
    { ...Scorers.toolCallAccuracy({ allowExtra: false }), name: "tool-call-accuracy-no-extra" },
    Scorers.trajectory(),
    { ...Scorers.trajectory({ order: "strict" }), name: "trajectory-strict" },
    Scorers.didCall("lookup_order"),
    Scorers.didNotCall("refund_order"),
    Scorers.maxToolCalls(1),
    Scorers.noToolErrors(),
  ],
  agent: { apiKey: "test", model: model.model, tools: [lookupOrder] },
}).run();

const [row] = run.rows;
console.log("output:", row?.output);
for (const s of row?.scores ?? []) {
  console.log(`  ${s.name.padEnd(28)} ${s.score}${s.reason ? `  ${s.reason}` : ""}`);
}

model.assertConsumed();
await model.close();
