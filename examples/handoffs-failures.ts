import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, type SDKAgent } from "loopzero-sdk";
import { Handoff, type HandoffOptions } from "loopzero-sdk-handoff";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Keep the SDK's agent registry and run memory in a temporary directory instead of ~/.loopzero.
process.env.LOOPZERO_HOME = mkdtempSync(join(tmpdir(), "handoffs-home-"));

// Support calls transfer_to_billing, the transfer fails, and support's own model answers instead.
async function attempt(label: string, options: HandoffOptions, billingFails = false) {
  const model = await startScriptedModelServer({
    steps: [
      { toolCalls: [{ name: "transfer_to_billing", input: {} }] },
      // When billing is reached, its model call fails with HTTP 400.
      ...(billingFails ? [{ error: { status: 400 } }] : []),
      { text: "Billing can't take this right now. I have opened ticket 1182 for you." },
    ],
  });
  const billing = await Agent.create({ apiKey: "test", model: model.model, name: "billing" });
  const support = await Agent.create({
    apiKey: "test",
    model: model.model,
    name: "support",
    plugins: [
      Handoff.asPlugin({ parentAgentId: "support", targets: [Handoff.create(billing, options)] }),
    ],
  });

  const result = await (await support.send("Refund order 42, please.")).wait();
  // The last request is support's model, called again with the failed tool result.
  const toolResult = model.requests.at(-1)?.messages.find((message) => message.role === "tool");
  console.log(`[${label}]`);
  console.log("  tool result:", JSON.stringify(toolResult?.content).replace(/agent-[0-9a-f-]{36}/g, "<billing id>"));
  console.log("  status:", result.status, "| reply:", result.result);

  model.assertConsumed();
  for (const agent of [support, billing] as SDKAgent[]) await agent.dispose();
  await model.close();
}

await attempt("isEnabled returns false", { isEnabled: () => false });
await attempt("onHandoff throws", {
  onHandoff: () => {
    throw new Error("Refunds are frozen during the audit.");
  },
});
await attempt("billing's run fails", {}, true);
