import { readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { addMemoryFact, Agent, listMemoryFacts, memoryPartitionId, removeMemoryFact } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

const cwd = process.cwd();

// Seed two users' memories without an agent. userId must match [a-z0-9][a-z0-9-_]*.
await addMemoryFact(cwd, "Prefers metric units.", { userId: "ada" });
await addMemoryFact(cwd, "Works night shifts.", { userId: "ada" });
await addMemoryFact(cwd, "Prefers imperial units.", { userId: "bob" });

// Any string becomes a valid userId with memoryPartitionId.
const tenantUser = memoryPartitionId("acme/bob@example.com");
await addMemoryFact(cwd, "Reports go to the finance channel.", { userId: tenantUser });
console.log("memoryPartitionId('acme/bob@example.com') =", tenantUser);

for (const userId of ["ada", "bob", tenantUser]) {
  const facts = await listMemoryFacts(cwd, { userId });
  console.log(`\n${userId}:`);
  for (const f of facts) console.log(`  ${f.id}  "${f.text}"  in ${relative(cwd, f.root)}`);
}

// One fact file, as written to disk.
const [first] = await listMemoryFacts(cwd, { userId: "ada" });
console.log(`\n${first!.id}:`);
console.log((await readFile(join(first!.root, first!.id), "utf8")).replace(/modified: .*/, "modified: <timestamp>"));

// An agent with userId reads only that partition.
const model = await startScriptedModelServer({ steps: [{ text: "ok" }] });
const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  local: { cwd },
  memory: { enabled: true, userId: "ada" },
});
await (await agent.send("Which units do I prefer?")).wait();
const system = String(model.requests[0]?.messages.find((m) => m.role === "system")?.content);
console.log("\nAda's agent recalled:");
console.log(system.match(/<memory>[\s\S]*<\/memory>/)?.[0]);
await agent.dispose();
await model.close();

// Remove one fact by id.
console.log("\nremoveMemoryFact:", await removeMemoryFact(cwd, first!.id, { userId: "ada" }));
console.log("again:", await removeMemoryFact(cwd, first!.id, { userId: "ada" }));
console.log("ada now:", (await listMemoryFacts(cwd, { userId: "ada" })).map((f) => f.text));
