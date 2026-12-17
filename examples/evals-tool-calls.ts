import { Tool } from "loopzero-sdk";
import { Eval, Scorers } from "loopzero-sdk/eval";
import { z } from "zod";

// Calls openai-chatgpt/gpt-6-luna through the stored ChatGPT login (no key). It prints the scores,
// not the reply, whose wording changes from run to run.
const lookupOrder = Tool.create({
  name: "lookup_order",
  description: "Look up an order by its number.",
  inputSchema: z.object({ id: z.number() }),
  handler: ({ id }) => `Order ${id}: delivered, damaged`,
});

const refundOrder = Tool.create({
  name: "refund_order",
  description: "Refund an order by its number.",
  inputSchema: z.object({ id: z.number() }),
  handler: ({ id }) => `Order ${id}: refunded`,
});

// The row asks for two calls, but expected lists only the first: the defaults allow the extra
// call, the strict variants do not.
const run = await Eval.create({
  name: "order-refund",
  dataset: [
    {
      input: "Look up order 42 first. Then refund it. Use the tools one after the other.",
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
    Scorers.didCall("refund_order"),
    Scorers.didNotCall("refund_order"),
    Scorers.maxToolCalls(1),
    Scorers.noToolErrors(),
  ],
  agent: { model: { id: "openai-chatgpt/gpt-6-luna" }, tools: [lookupOrder, refundOrder] },
}).run();

const [row] = run.rows;
console.log(`replied: ${typeof row?.output === "string" && row.output.length > 0}, error: ${row?.error ?? "none"}`);
for (const s of row?.scores ?? []) {
  console.log(`  ${s.name.padEnd(28)} ${s.score}${s.reason ? `  ${s.reason}` : ""}`);
}
