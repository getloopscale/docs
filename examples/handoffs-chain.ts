import { Agent } from "loopzero-sdk";
import { Handoff, type HandoffOptions } from "loopzero-sdk-handoff";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Keep the SDK's agent registry and run memory in a temporary directory instead of ~/.loopzero.
process.env.LOOPZERO_HOME = mkdtempSync(join(tmpdir(), "handoffs-home-"));

// Triage hands off to billing, and billing hands off to refunds: a chain of two hops.
async function chain(label: string, triageDepth: number) {
  const model = await startScriptedModelServer({
    steps: [
      { toolCalls: [{ name: "transfer_to_billing", input: {} }] },
      { toolCalls: [{ name: "transfer_to_refunds", input: {} }] },
      // With room for two hops this is refunds' answer. Otherwise billing gets an error and answers.
      { text: triageDepth >= 2 ? "Refunds: order 42 refunded." : "Billing: I'll process it myself." },
    ],
  });
  const log: HandoffOptions = {
    onHandoff: (ctx) => console.log(`  hop ${ctx.currentDepth}: ${ctx.chain.join(" -> ")}`),
  };
  // Each agent gets an explicit agentId, and the same string is its parentAgentId.
  // A fixed agentId resumes its stored conversation, so each scenario gets an empty session folder.
  const local = { sessionDir: mkdtempSync(join(tmpdir(), "handoffs-chain-")) };
  const base = { apiKey: "test", model: model.model, local };
  const refunds = await Agent.create({ ...base, agentId: "refunds", name: "refunds" });
  const billing = await Agent.create({
    ...base,
    agentId: "billing",
    name: "billing",
    plugins: [Handoff.asPlugin({ parentAgentId: "billing", targets: [Handoff.create(refunds, log)] })],
  });
  const triage = await Agent.create({
    ...base,
    agentId: "triage",
    name: "triage",
    plugins: [
      Handoff.asPlugin({
        parentAgentId: "triage",
        maxHandoffDepth: triageDepth,
        targets: [Handoff.create(billing, log)],
      }),
    ],
  });

  console.log(`[${label}]`);
  const result = await (await triage.send("Refund order 42.")).wait();
  const failed = model.requests.at(-1)?.messages.filter((message) => message.role === "tool").at(-1);
  if (failed) console.log("  billing's tool result:", JSON.stringify(failed.content));
  console.log("  reply:", result.result);

  model.assertConsumed();
  for (const agent of [triage, billing, refunds]) {
    await agent.dispose();
    await Agent.delete(agent.agentId); // so the IDs are free the next time this program runs
  }
  await model.close();
}

await chain("maxHandoffDepth 5 (default)", 5);
await chain("maxHandoffDepth 1 on triage", 1);
