import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, type SessionRecord, type SessionStore } from "loopzero-sdk";
import { sessionStoreConformanceCases, startScriptedModelServer } from "loopzero-sdk/testing";

/** A session store over a Map, standing in for a database table keyed by agent id. */
class MapSessionStore implements SessionStore {
  constructor(
    private readonly rows = new Map<string, string[]>(), // one JSON string per record, in append order
    private readonly owners = new Map<string, string>(),
  ) {}

  async readRecords(agentId: string): Promise<SessionRecord[]> {
    return (this.rows.get(agentId) ?? []).map((row) => JSON.parse(row) as SessionRecord);
  }

  async appendRecords(agentId: string, records: readonly SessionRecord[]): Promise<void> {
    const rows = this.rows.get(agentId) ?? [];
    rows.push(...records.map((record) => JSON.stringify(record)));
    this.rows.set(agentId, rows);
  }

  async readOwner(agentId: string): Promise<string | undefined> {
    return this.owners.get(agentId);
  }

  async writeOwner(agentId: string, ownerId: string): Promise<void> {
    this.owners.set(agentId, ownerId);
  }
}

// 1. Check the store against the SessionStore contract.
for (const check of sessionStoreConformanceCases({ create: async () => new MapSessionStore() })) {
  if (check.skipReason !== undefined) {
    console.log(`skip  ${check.name}`);
    continue;
  }
  await check.run();
  console.log(`pass  ${check.name}`);
}

// 2. Use it. Two "hosts" share the backing maps but not a working folder. Host B runs in this
// process, so Agent.delete first drops host A's registration (in memory and in host A's registry
// file), as a fresh process would not have it. The records stay in the store.
// Scripted model: this section is about testing a store, so the replies are fixed and the request
// host B sends can be printed exactly.
const model = await startScriptedModelServer({
  steps: [{ text: "Noted: the code word is heron." }, { text: "The code word is heron." }],
});
const rows = new Map<string, string[]>();
const owners = new Map<string, string>();

const hostA = await Agent.create({
  agentId: "chat-9",
  apiKey: "test",
  model: model.model,
  local: { cwd: mkdtempSync(join(tmpdir(), "host-a-")), sessionStore: new MapSessionStore(rows, owners) },
});
await (await hostA.send("The code word is heron.")).wait();
await hostA.dispose();
await Agent.delete("chat-9");
console.log("records stored:", rows.get("chat-9")?.length);

const hostB = { apiKey: "test", local: { cwd: mkdtempSync(join(tmpdir(), "host-b-")), sessionStore: new MapSessionStore(rows, owners) } };
try {
  await Agent.resume("chat-9", hostB); // no model: the store alone cannot bring the agent back
} catch (error) {
  console.log("host B without model:", (error as { code?: string }).code);
}
const resumed = await Agent.resume("chat-9", { ...hostB, model: model.model });
await (await resumed.send("What is the code word?")).wait();
await resumed.dispose();
console.log("host B sent:", model.requests.at(-1)?.messages.map((m) => String(m.content)));
console.log("records stored:", rows.get("chat-9")?.length);
await model.close();
