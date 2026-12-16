import { Agent, Squad } from "loopzero-sdk";
import { startFakeModelServer } from "loopzero-sdk/testing";

// A local model server that plays three roles, so this runs with no key and no model call.
// It answers from the agent's system prompt and the last user message it received.
const model = await startFakeModelServer({
  reply: (request) => {
    const system = String(request.messages.find((m) => m.role === "system")?.content ?? "");
    const users = request.messages.filter((m) => m.role === "user");
    const input = String(users.at(-1)?.content ?? "");
    if (system.includes("outliner")) return `1. What tides are\n2. Why the moon matters\n3. Spring and neap tides`;
    if (system.includes("writer")) return `Draft (${input.split("\n").length} sections): Tides rise and fall twice a day...`;
    return `Edited: ${input.replace("Draft", "Final post")}`;
  },
});

const outliner = await Agent.create({ apiKey: "test", model: model.model, systemPrompt: "You are the outliner." });
const writer = await Agent.create({ apiKey: "test", model: model.model, systemPrompt: "You are the writer." });
const editor = await Agent.create({ apiKey: "test", model: model.model, systemPrompt: "You are the editor." });

const squad = Squad.create({ agents: [outliner, writer, editor] });
const run = await squad.run("Write a short post about tides.");

console.log("status:", run.status);
for (const step of run.steps) {
  console.log(`${step.stepId} ${step.status} attempts=${step.attempts}`);
  console.log(`  output: ${JSON.stringify(step.output)}`);
}
console.log("result:", run.result);

// What each agent was sent: the run input for the first, the previous output for the others.
for (const [i, request] of model.requests.entries()) {
  const sent = request.messages.filter((m) => m.role === "user").at(-1)?.content;
  console.log(`agent-${i} received: ${JSON.stringify(sent)}`);
}

await Promise.all([outliner.dispose(), writer.dispose(), editor.dispose()]);
await model.close();
