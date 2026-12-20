import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, type SDKAgent } from "loopzero-sdk";
import { ConfigurationError } from "loopzero-sdk/errors";
import { Handoff, HandoffNameCollisionError } from "loopzero-sdk-handoff";

// Keep the SDK's agent registry and run memory in a temporary directory instead of ~/.loopzero.
process.env.LOOPZERO_HOME = mkdtempSync(join(tmpdir(), "handoffs-home-"));

// No message is sent, so no model is called: everything here happens in Agent.create and Handoff.create.
const base = { model: { id: "openai-chatgpt/gpt-6-luna" } };

// The tool name each agent name gives.
for (const name of ["billing", "agent-billing", "Billing EU (west)", "billing-EU", "日本"]) {
  const agent = await Agent.create({ ...base, name });
  console.log(`${JSON.stringify(name).padEnd(20)} -> ${Handoff.create(agent).resolvedToolName}`);
  await agent.dispose();
}

// Two targets whose names give the same tool name: the sender's Agent.create rejects.
const euWest = await Agent.create({ ...base, name: "billing EU" });
const euCentral = await Agent.create({ ...base, name: "billing (EU)" });
try {
  await Agent.create({
    ...base,
    name: "support",
    plugins: [Handoff.asPlugin({ parentAgentId: "support", targets: [euWest, euCentral] })],
  });
} catch (error) {
  if (error instanceof HandoffNameCollisionError) console.log(`${error.name}: ${error.conflictingName}`);
}

// toolName on one of them fixes it.
const support = await Agent.create({
  ...base,
  name: "support",
  plugins: [
    Handoff.asPlugin({
      parentAgentId: "support",
      targets: [euWest, Handoff.create(euCentral, { toolName: "transfer_to_billing_eu_central" })],
    }),
  ],
});
console.log("created support with two billing targets");

// Handoff.create checks the target only.
for (const target of [undefined, {}]) {
  try {
    Handoff.create(target as unknown as SDKAgent);
  } catch (error) {
    if (error instanceof ConfigurationError) console.log(`${error.code}: ${error.message}`);
  }
}

for (const agent of [support, euWest, euCentral]) await agent.dispose();
