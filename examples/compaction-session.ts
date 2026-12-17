// Scripted model: no model is called; Agent.create needs a key, and the fixture key keeps the example offline.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, readSessionMessages } from "loopzero-sdk";

const dir = mkdtempSync(join(tmpdir(), "compaction-session-"));
const sessionDir = join(dir, "sessions");

const agent = await Agent.create({
  agentId: "support",
  apiKey: "loopzero_test_compaction",
  model: { id: "openai/gpt-4o-mini" },
  local: { cwd: dir, sessionDir },
});

// Three finished turns, written to the transcript without a model call.
await Agent.injectSessionTurn("support", {
  userText: "Order 4411 arrived damaged.",
  assistantText: "Sorry about that. I can send a replacement.",
});
await Agent.injectSessionTurn("support", {
  userText: "Yes please, same address.",
  assistantText: "Replacement for 4411 is booked.",
});
await Agent.injectSessionTurn("support", {
  userText: "When will it arrive?",
  assistantText: "Within 3 business days.",
});
console.log(`before: ${(await Agent.transcript("support")).length} messages`);

const result = await Agent.compact("support", {
  onPreCompact: ({ trigger, messages }) => {
    console.log(`onPreCompact: trigger=${trigger}, ${messages.length} messages about to be summarized`);
  },
  // Your own summarizer instead of the default model call.
  summarize: async (messages) =>
    `Order 4411 arrived damaged. A replacement to the same address is booked and arrives within 3 business days. (${messages.length} messages summarized)`,
});
console.log("result:", result);

console.log("\nwhat the next send replays:");
for (const message of await Agent.transcript("support")) {
  console.log(`  ${message.role}: ${message.text.replace("\n", " ")}`);
}

const all = await readSessionMessages({ sessionId: "support", cwd: dir, sessionDir, scope: "all" });
console.log(`\nstill on disk: ${all.length} messages (the file is append-only)`);

await agent.dispose();
