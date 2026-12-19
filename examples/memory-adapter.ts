import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  Agent, extractRawId, type SDKAgent, type MemoryAdapter, type MemoryFact, MemoryAdapterError, mkMemoryId, Plugin, Tool,
} from "loopzero-sdk";
import { z } from "zod";

// A memory adapter that keeps facts in a Map, one list per userId.
// A real adapter would call a memory service here.
function mapAdapter(): MemoryAdapter {
  const facts = new Map<string, MemoryFact[]>();
  let next = 0;
  return {
    id: "map",
    capabilities: { history: false, sessions: false, tenancy: false, reasoning: false, toolSchemas: false, prefetch: false },
    isAvailable: () => true,
    async write(content, ctx) {
      const text = typeof content === "string" ? content : content.map((m) => m.content).join("\n");
      const id = mkMemoryId("map", String(++next));
      facts.set(ctx.userId, [...(facts.get(ctx.userId) ?? []), { id, content: text }]);
      return id;
    },
    async recall(query, ctx, k = 10) {
      // A crude keyword match: a fact matches when it contains the first 4 letters of a query word.
      const words = query.toLowerCase().split(/\W+/).filter((w) => w.length >= 3);
      return (facts.get(ctx.userId) ?? [])
        .filter((f) => words.some((w) => f.content.toLowerCase().includes(w.slice(0, 4))))
        .slice(0, k);
    },
    async delete(id) {
      const raw = extractRawId(id, "map"); // throws for an id another adapter minted
      for (const [user, list] of facts) facts.set(user, list.filter((f) => f.id !== mkMemoryId("map", raw)));
    },
  };
}

// Register it with Agent.create({ plugins: [mapMemory()] }); agent.memory then routes to it.
const mapMemory = () =>
  Plugin.create({ name: "map-memory", version: "1.0.0", kind: "memory", createProvider: mapAdapter });

// 1. The adapter called directly, with the same arguments agent.memory passes it.
const adapter = mapAdapter();
const ada = { userId: "ada" };

const id = await adapter.write("Ada's team ships on Thursdays.", ada);
console.log("write ->", id);
console.log("recall ->", (await adapter.recall("when does the team ship", ada)).map((f) => f.content));

await adapter.write("Bob's team ships on Mondays.", { userId: "bob" });
console.log("bob ->", (await adapter.recall("team ship", { userId: "bob" })).map((f) => f.content));

await adapter.delete(id);
console.log("after delete ->", (await adapter.recall("team ship", ada)).map((f) => f.content));

try {
  await adapter.delete(mkMemoryId("mem0", "42"));
} catch (error) {
  const e = error as MemoryAdapterError;
  console.log("foreign id ->", e.name, e.code);
}

// 2. The adapter registered in an agent. agent.memory routes to it, and a tool lets the model search it.
const cwd = await mkdtemp(join(tmpdir(), "loopzero-adapter-"));
process.env.LOOPZERO_STATE_DIR = join(cwd, ".state"); // keeps run state in <cwd>/.state, not ~/.loopzero
let agent: SDKAgent | undefined; // declared with a type so the tool's handler can reach the agent created below
const recallTool = Tool.create({
  name: "recall_memory",
  description: "Search what is remembered about the current user. Pass one or two keywords.",
  inputSchema: z.object({ query: z.string() }),
  handler: async ({ query }) => {
    const found = (await agent?.memory?.recall(query, undefined, 5)) ?? [];
    console.log("tool recall_memory ->", found.map((f) => f.content));
    return found.map((f) => f.content).join("\n") || "nothing remembered";
  },
});
agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  local: { cwd, sessionDir: join(cwd, ".sessions") }, // JSONL session transcripts go to <cwd>/.sessions
  plugins: [mapMemory()],
  memoryContext: { userId: "ada" },
  tools: [recallTool],
  systemPrompt: "Call recall_memory before you answer a question about the user. Answer in one line.",
});
console.log("agent.memory.write ->", await agent.memory?.write("Ada's team ships on Thursdays."));
const run = await (await agent.send("On which day does my team ship?")).wait();
console.log("Agent:", run.status);
if (run.error) console.log("Error:", run.error.code, run.error.message);
console.log("Reply:", run.result);
await agent.dispose();
