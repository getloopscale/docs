// Scripted model: this example tests a squad offline, so every model reply is fixed in advance.
import { Agent, Squad } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// One server answers all three agents, in the order they call it.
const model = await startScriptedModelServer({
  steps: [
    { text: "1. What tides are\n2. Why the moon matters" },
    { text: "Tides rise and fall twice a day." },
    { error: { status: 400, body: { error: { message: "bad request" } } } },
  ],
});
const outliner = await Agent.create({ apiKey: "test", model: model.model });
const writer = await Agent.create({ apiKey: "test", model: model.model });
const editor = await Agent.create({ apiKey: "test", model: model.model });

const run = await Squad.create({ agents: [outliner, writer, editor] }).run("Write a short post about tides.");

console.log("status:", run.status);
for (const step of run.steps) {
  console.log(`${step.stepId} ${step.status}`, step.error ? `${step.error.name}: ${step.error.message}` : JSON.stringify(step.output));
}

// What each agent was sent: the run input for the first, the previous reply for the others.
for (const [i, request] of model.requests.entries()) {
  const sent = request.messages.filter((m) => m.role === "user").at(-1)?.content;
  console.log(`agent-${i} was sent: ${JSON.stringify(sent)}`);
}

// Throws UnconsumedModelStepsError if the squad made fewer model calls than scripted.
model.assertConsumed();
console.log("all scripted replies used");

await Promise.all([outliner.dispose(), writer.dispose(), editor.dispose()]);
await model.close();
