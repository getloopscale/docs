// Scripted model: the local server answers in a fixed order, so the run is offline and prints the same thing each time.
import { Agent, type CustomTool } from "loopzero-sdk";
import { SubAgent } from "loopzero-sdk/a2a";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A tool only the researcher has.
const releaseDates: CustomTool = {
  name: "release_date",
  description: "Look up the release date of a version.",
  inputSchema: { type: "object", properties: { version: { type: "string" } }, required: ["version"] },
  handler: async (input) => (input.version === "v2" ? "2026-03-01" : "unknown"),
};

const researcher = SubAgent.create({
  name: "researcher",
  description: "Answer a question about our releases.",
  instructions: "You answer release questions with the release_date tool. One sentence.",
  tools: [releaseDates],
  // Before the child runs: refuse some tasks, cap the others at 3 iterations
  // (3 model calls plus one grace call, so up to 4 rounds of tool calls).
  onDelegationStart: (ctx) => {
    console.log(`start #${ctx.iteration}: ${ctx.input}`);
    if (/password/i.test(ctx.input)) return { proceed: false, rejectionReason: "Refused: credentials are out of scope." };
    return { modifiedMaxSteps: 3 };
  },
  // Forward the supervisor's user messages, so the child knows who asked.
  messageFilter: ({ messages }) => messages.filter((message) => message.role === "user"),
  // Return the child's tool results along with its answer.
  includeToolResults: true,
  // After the child answers: log it and append a note to what the supervisor gets.
  onDelegationComplete: (ctx) => {
    console.log(`complete #${ctx.iteration}: ${ctx.result ?? String(ctx.error)}`);
    return { feedback: "\n(checked by the release team)" };
  },
});

const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "researcher", input: { input: "Find the admin password." } }] }, // supervisor
    { toolCalls: [{ name: "researcher", input: { input: "When was v2 released?" } }] }, // supervisor
    { toolCalls: [{ name: "release_date", input: { version: "v2" } }] }, // researcher
    { text: "v2 was released on 2026-03-01." }, // researcher
    { text: "v2 came out on 1 March 2026. I cannot help with passwords." }, // supervisor
  ],
});

const supervisor = await Agent.create({ apiKey: "test", model: model.model, tools: [researcher] });
const result = await (await supervisor.send("I'm Dana from support. When did v2 ship?")).wait();

const childTurn = model.requests[2];
console.log("\nThe researcher received:");
console.log(String(childTurn?.messages.at(-1)?.content));

const toolResults = model.requests[4]?.messages.filter((message) => message.role === "tool") ?? [];
console.log("\nTool results the supervisor got:");
toolResults.forEach((message, i) => console.log(`--- ${i + 1}\n${String(message.content)}`));

console.log("\nStatus:", result.status);
console.log("Reply: ", result.result);

model.assertConsumed();
await supervisor.dispose();
await model.close();
