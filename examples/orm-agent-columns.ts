import { drizzle } from "drizzle-orm/better-sqlite3";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { createRepository, getAgentContext, withAgentContext } from "loopzero-orm";

// The three property names loopzero-orm fills: agentId, runId, conversationId.
// The SQL column names are yours to choose.
const events = sqliteTable("events", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull(),
  agentId: text("agent_id"),
  runId: text("run_id"),
  conversationId: text("conversation_id"),
});

const db = drizzle(":memory:");
db.$client.exec(
  "CREATE TABLE events (id TEXT PRIMARY KEY, kind TEXT NOT NULL, agent_id TEXT, run_id TEXT, conversation_id TEXT)",
);
const eventsRepo = createRepository(db, events);

const show = (row: typeof events.$inferSelect) =>
  `${row.id}: agentId=${row.agentId} runId=${row.runId} conversationId=${row.conversationId}`;

await withAgentContext({ agentId: "planner", runId: "run-1", conversationId: "conv-7" }, async () => {
  console.log("context: ", getAgentContext());
  console.log(show(await eventsRepo.insert({ id: "e1", kind: "filled" })));
  console.log(show(await eventsRepo.insert({ id: "e2", kind: "explicit", agentId: "reviewer", runId: null })));

  // A nested context replaces the outer one. Fields are not merged.
  await withAgentContext({ conversationId: "conv-8" }, async () => {
    console.log(show(await eventsRepo.insert({ id: "e3", kind: "nested" })));
  });
});

// update() fills the columns too, so the row now names the agent that changed it last.
await withAgentContext({ agentId: "reviewer" }, async () => {
  console.log(show(await eventsRepo.update("e1", { kind: "reviewed" })));
});

console.log("outside: ", getAgentContext());
