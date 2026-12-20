// Scripted model: a test of the handoff wiring must print the same thing on every run, so a local server plays both models.
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";
import { startScriptedModelServer, type ScriptedModelServer } from "loopzero-sdk/testing";
import { Handoff, RECOMMENDED_HANDOFF_PROMPT_PREFIX, handoffTo, type HandoffOptions } from "loopzero-sdk-handoff";

// The SDK keeps its agent registry and run memory under LOOPZERO_HOME (default ~/.loopzero).
// Point it at a temporary directory so this program leaves nothing in your home directory.
process.env.LOOPZERO_HOME = mkdtempSync(join(tmpdir(), "handoffs-home-"));

// The wiring under test: support may transfer to billing.
async function createAgents(server: ScriptedModelServer, billingOptions: HandoffOptions = {}) {
  const local = { sessionDir: mkdtempSync(join(tmpdir(), "handoffs-test-")) };
  const billing = await Agent.create({
    apiKey: "test",
    model: server.model,
    local,
    name: "billing",
    systemPrompt: "You are the billing specialist.",
  });
  const support = await Agent.create({
    apiKey: "test",
    model: server.model,
    local,
    name: "support",
    systemPrompt: `${RECOMMENDED_HANDOFF_PROMPT_PREFIX}\n\nYou are front-line support.`,
    plugins: [Handoff.asPlugin({ parentAgentId: "support", targets: [Handoff.create(billing, billingOptions)] })],
  });
  return { billing, support };
}

// 1. The transfer happens, billing gets the user's words, and billing's reply is the result.
{
  // One server plays both agents. Each model request takes the next step, whichever agent sends it.
  const model = await startScriptedModelServer({
    steps: [
      { toolCalls: [{ name: "transfer_to_billing", input: { reason: "refund" } }] }, // support's model
      { text: "Refund issued for order 42." }, // billing's model
    ],
  });
  const { billing, support } = await createAgents(model);

  const result = await (await support.send("Refund order 42.")).wait();
  assert.equal(result.status, "finished");
  assert.equal(result.result, "Refund issued for order 42.");
  const [toSupport, toBilling] = model.requests;
  const tools = (toSupport?.tools ?? []) as Array<{ function: { name: string } }>;
  assert.deepEqual(tools.map((tool) => tool.function.name), ["transfer_to_billing"]);
  assert.deepEqual(toBilling?.messages.map((message) => message.role), ["system", "user"]);
  // assertConsumed() only counts requests, so check that the second one came from billing.
  assert.equal(toBilling?.messages[0]?.content, "You are the billing specialist.");
  assert.equal(toBilling?.messages[1]?.content, "Refund order 42.");
  model.assertConsumed(); // two requests: support's, then billing's
  console.log("ok - support hands a refund to billing, and billing's reply is the result");

  await support.dispose();
  await billing.dispose();
  await model.close();
}

// 2. A refused transfer reaches support's model as a failed tool result, and support answers.
{
  const model = await startScriptedModelServer({
    steps: [
      { toolCalls: [{ name: "transfer_to_billing", input: {} }] },
      { text: "Billing is closed today. I have opened a ticket." },
    ],
  });
  const { billing, support } = await createAgents(model, { isEnabled: false });

  const result = await (await support.send("Refund order 42.")).wait();
  assert.equal(result.status, "finished");
  assert.equal(result.result, "Billing is closed today. I have opened a ticket.");
  const toolResult = model.requests[1]?.messages.find((message) => message.role === "tool");
  assert.equal(toolResult?.content, `[stderr]\nHandoff to ${billing.agentId} is disabled (isEnabled returned false)`);
  // Both requests came from support: billing's model was never called.
  assert.ok(String(model.requests[1]?.messages[0]?.content).endsWith("You are front-line support."));
  model.assertConsumed();
  console.log("ok - a disabled target gives support's model the refusal, and support answers");

  await support.dispose();
  await billing.dispose();
  await model.close();
}

// 3. handoffTo calls only the receiver's model.
{
  const model = await startScriptedModelServer({ steps: [{ text: "Order 42 was refunded on Monday." }] });
  const { billing, support } = await createAgents(model);

  const reply = await handoffTo(support, billing, "Was order 42 refunded?");
  assert.equal(reply, "Order 42 was refunded on Monday.");
  assert.equal(model.requests.length, 1);
  assert.equal(model.requests[0]?.messages.at(-1)?.content, "Was order 42 refunded?");
  model.assertConsumed();
  console.log("ok - handoffTo sends the message as given and returns billing's reply");

  await support.dispose();
  await billing.dispose();
  await model.close();
}
