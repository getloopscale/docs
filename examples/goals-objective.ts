import { Agent } from "loopzero-sdk";

const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You are a concise assistant. Do exactly what is asked, one step at a time.",
});

// Explicit goal → ephemeral loop.
const loop = agent.runUntil?.(
  "List the first 3 prime numbers, one per line, then say the word DONE.",
  { maxTurns: 4 },
);

let ev = await loop!.next();
while (!ev.done) {
  const e = ev.value;
  if (e.type === "turn_start") console.log(`turn ${e.turn} → send`);
  else if (e.type === "judge_verdict") console.log(`turn ${e.turn} → judge: ${e.verdict}`);
  else if (e.type === "status_change") console.log(`status: ${e.status}`);
  ev = await loop!.next();
}

const result = ev.value; // GoalResult
console.log("goal status:", result.status);
console.log("turns used: ", result.turnsUsed);

await agent.dispose();
