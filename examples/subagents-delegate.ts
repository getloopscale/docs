// Scripted model: the local server answers in a fixed order, so the run is offline and prints the same thing each time.
import { Agent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A local model that answers in a fixed order. It plays both agents, so the run needs no key:
// turn 1 is the supervisor, turn 2 the translator, turn 3 the supervisor again.
const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "translator", input: { input: "Translate 'good morning' into French." } }] },
    { text: "bonjour" },
    { text: "In French, 'good morning' is 'bonjour'." },
  ],
});

const supervisor = await Agent.create({
  apiKey: "test",
  model: model.model,
  systemPrompt: "You answer travel questions. Delegate every translation to the translator.",
  agents: {
    translator: {
      description: "Translate a short English phrase into French.",
      prompt: "You translate English to French. Reply with only the translation.",
    },
  },
});

const run = await supervisor.send("How do I say 'good morning' in French?");
for await (const event of run.stream()) {
  if (event.type === "tool_call") console.log(`event: tool_call ${event.name} ${event.status}`);
}
const result = await run.wait();

const [supervisorTurn, translatorTurn, finalTurn] = model.requests;
const tool = (supervisorTurn?.tools as { function: { name: string; description: string; parameters: unknown } }[])[0];
console.log("\nThe supervisor's model saw this tool:");
console.log(`  ${tool?.function.name}: ${tool?.function.description}`);
console.log(`  parameters: ${JSON.stringify(tool?.function.parameters)}`);

console.log("\nThe translator's model received:");
for (const message of translatorTurn?.messages ?? []) console.log(`  ${message.role}: ${String(message.content)}`);

console.log("\nThe tool result the supervisor got back:");
console.log(`  ${String(finalTurn?.messages.at(-1)?.content)}`);

console.log("\nStatus:", result.status);
console.log("Reply: ", result.result);

model.assertConsumed();
await supervisor.dispose();
await model.close();
