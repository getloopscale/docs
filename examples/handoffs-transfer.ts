import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";
import { Handoff, RECOMMENDED_HANDOFF_PROMPT_PREFIX } from "loopzero-sdk-handoff";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Keep the SDK's agent registry and run memory in a temporary directory instead of ~/.loopzero.
process.env.LOOPZERO_HOME = mkdtempSync(join(tmpdir(), "handoffs-home-"));

// A fake model that plays both agents: support calls the transfer tool, then billing answers.
const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "transfer_to_billing", input: { reason: "Refund request" } }] },
    { text: "I have refunded the duplicate charge on order 42. It reaches your card in 3 to 5 days." },
    { text: "You're welcome. The refund is on its way." },
  ],
});

// The specialist that takes over.
const billing = await Agent.create({
  apiKey: "test",
  model: model.model,
  name: "billing",
  systemPrompt: "You are the billing specialist. You can refund duplicate charges.",
});

// Front-line support, wired to hand off to billing.
const support = await Agent.create({
  apiKey: "test",
  model: model.model,
  name: "support",
  systemPrompt: `${RECOMMENDED_HANDOFF_PROMPT_PREFIX}\n\nYou are front-line support.`,
  plugins: [
    Handoff.asPlugin({
      parentAgentId: "support",
      targets: [
        Handoff.create(billing, {
          toolDescription: "Billing specialist. Use for charges, refunds and invoices.",
        }),
      ],
    }),
  ],
});

const run = await support.send("I was charged twice for order 42. Can I get a refund?");
for await (const event of run.stream()) {
  if (event.type === "tool_call") console.log(`tool_call ${event.name}: ${event.status}`);
}
const result = await run.wait();
console.log("status:", result.status);
console.log("reply: ", result.result);

// What each model request carried. Request 0 is support, request 1 is billing.
const [toSupport, toBilling] = model.requests;
const tools = (toSupport?.tools ?? []) as Array<{ function: { name: string } }>;
console.log("support's tools:", tools.map((tool) => tool.function.name).join(", "));
console.log(
  "billing received:",
  toBilling?.messages.map((message) => `${message.role}: ${message.content}`).join(" | "),
);

// The next message goes to support again. Its history now holds billing's answer.
const followUp = await (await support.send("Thanks!")).wait();
console.log("follow-up reply:", followUp.result);
console.log(
  "support's history on the follow-up:",
  model.requests[2]?.messages.map((message) => message.role).join(", "),
);

model.assertConsumed();
await support.dispose();
await billing.dispose();
await model.close();
