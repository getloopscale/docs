import {
  Agent,
  extractRawId,
  type MemoryAdapter,
  type MemoryFact,
  mkMemoryId,
  Plugin,
} from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A memory adapter that keeps facts in a Map, one list per userId.
// A real adapter would call a memory service here.
function mapMemory(): Plugin {
  const facts = new Map<string, MemoryFact[]>();
  let next = 0;
  const adapter: MemoryAdapter = {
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
      const words = query.toLowerCase().split(/\W+/).filter(Boolean);
      return (facts.get(ctx.userId) ?? [])
        .filter((f) => words.some((w) => f.content.toLowerCase().includes(w)))
        .slice(0, k);
    },
    async delete(id) {
      const raw = extractRawId(id, "map"); // throws for an id another adapter minted
      for (const [user, list] of facts) facts.set(user, list.filter((f) => f.id !== mkMemoryId("map", raw)));
    },
  };
  return Plugin.create({ name: "map-memory", version: "1.0.0", kind: "memory", createProvider: () => adapter });
}

const model = await startScriptedModelServer({ steps: [{ text: "Noted." }] });
const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  local: { cwd: process.cwd() },
  plugins: [mapMemory()],
  memoryContext: { userId: "ada" },
  // Copy every fact the built-in store saves to the adapters too.
  memory: { enabled: true, mirror: { write: true } },
});

// 1. The direct API talks to the adapters only.
const id = await agent.memory!.write("Ada's team ships on Thursdays.");
console.log("write ->", id);
console.log("recall ->", (await agent.memory!.recall("when does the team ship")).map((f) => f.content));
console.log("adapter ->", agent.memory!.adapter()?.id);

// 2. A "Remember:" message saves to the built-in store, and the mirror copies it.
await (await agent.send("Remember: Ada's staging host is st-1.")).wait();
console.log("after Remember: ->", (await agent.memory!.recall("staging host")).map((f) => f.content));

// 3. Delete routes by the id's prefix.
await agent.memory!.delete(id);
console.log("after delete ->", (await agent.memory!.recall("team ship")).map((f) => f.content));

// 4. Another user sees nothing of Ada's.
console.log("other user ->", await agent.memory!.recall("staging", { userId: "bob" }));

await agent.dispose();
await model.close();
