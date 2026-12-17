// Scripted model: this example tests a goal loop, so every model reply is fixed in advance.
import { Agent, GOAL_CONTINUATION_MARKER, type JudgeResult, runGoalLoop } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Two model turns: the first reply misses a prime, the second is complete.
const server = await startScriptedModelServer({
  steps: [{ text: "2\n3\n5\n7" }, { text: "2\n3\n5\n7\n11" }],
});
const agent = await Agent.create({ apiKey: "test", model: server.model });

// A judge written in code: no model call, the same verdict on every run.
const judge = async ({ lastResponse }: { lastResponse: string }): Promise<JudgeResult> => {
  const primes = lastResponse.split("\n").filter((line) => /^\d+$/.test(line.trim()));
  return primes.length >= 5
    ? { verdict: "done", reason: `${primes.length} primes listed`, parseFailed: false }
    : { verdict: "continue", reason: `only ${primes.length} primes so far`, parseFailed: false };
};

const loop = runGoalLoop(agent, "List the first five prime numbers, one per line.", { maxTurns: 3 }, { judge });

let step = await loop.next();
while (!step.done) {
  const event = step.value;
  if (event.type === "judge_verdict") console.log(`turn ${event.turn}: ${event.verdict} (${event.reason})`);
  if (event.type === "status_change") console.log(`status: ${event.status}`);
  step = await loop.next();
}
console.log("result:", JSON.stringify(step.value));

// What the model received on each turn: the goal itself, then a continuation prompt.
const userTexts = server.requests.map((request) => {
  const last = request.messages.at(-1);
  return typeof last?.content === "string" ? last.content : JSON.stringify(last?.content);
});
console.log("turn 1 prompt:", userTexts[0]);
console.log("turn 2 prompt starts with the marker:", userTexts[1]?.startsWith(GOAL_CONTINUATION_MARKER));
console.log("turn 2 prompt repeats the goal:", userTexts[1]?.includes("<objective>\nList the first five prime numbers"));

server.assertConsumed();
await agent.dispose();
await server.close();
