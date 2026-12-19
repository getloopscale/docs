import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { addMemoryFact, Agent, listMemoryFacts, memoryPartitionId, removeMemoryFact } from "loopzero-sdk";

// Per-user stores, written from your code and read by agents.
const cwd = await mkdtemp(join(tmpdir(), "loopzero-users-"));
process.env.LOOPZERO_STATE_DIR = join(cwd, ".state"); // keeps the store in <cwd>/.state/memory, not ~/.loopzero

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

// One agent per user on the same cwd. Each one sees only its user's folder.
for (const userId of ["ada", "bob"]) {
  const agent = await Agent.create({
    apiKey: process.env.OPENROUTER_API_KEY,
    model: { id: "openai/gpt-4o-mini" },
    local: { cwd, sessionDir: join(cwd, ".sessions") }, // JSONL session transcripts go to <cwd>/.sessions
    memory: { enabled: true, userId },
  });
  const run = await (await agent.send("Which units do I prefer? Answer in a few words.")).wait();
  console.log(`\n${userId} asks: ${run.result}`);
  if (run.error) console.log("Error:", run.error.code, run.error.message);
  await agent.dispose();
}

// Remove one fact by id.
console.log("\nremoveMemoryFact:", await removeMemoryFact(cwd, first!.id, { userId: "ada" }));
console.log("again:", await removeMemoryFact(cwd, first!.id, { userId: "ada" }));
console.log("ada now:", (await listMemoryFacts(cwd, { userId: "ada" })).map((f) => f.text));
