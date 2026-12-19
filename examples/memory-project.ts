import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";

const cwd = await mkdtemp(join(tmpdir(), "loopzero-memory-")); // the store is keyed by cwd
process.env.LOOPZERO_STATE_DIR = join(cwd, ".state"); // keeps the store in <cwd>/.state/memory, not ~/.loopzero

const createAgent = () =>
  Agent.create({
    apiKey: process.env.OPENROUTER_API_KEY,
    model: { id: "openai/gpt-4o-mini" },
    local: { cwd, sessionDir: join(cwd, ".sessions") }, // JSONL session transcripts go to <cwd>/.sessions
    memory: { enabled: true },
    systemPrompt: "You are concise. Recall from memory when asked.",
  });

// Agent 1: "Remember: <fact>" is the form that stores a fact.
const first = await createAgent();
const t1 = await (await first.send("Remember: my project's deploy command is 'make ship'.")).wait();
console.log("Agent 1:", t1.status);
if (t1.error) console.log("Error:", t1.error.code, t1.error.message);
await first.dispose();

// Agent 2: a new agent with an empty conversation finds the fact in the store.
const second = await createAgent();
const t2 = await (await second.send("What is my project's deploy command? Answer with just the command.")).wait();
console.log("Agent 2:", t2.status);
if (t2.error) console.log("Error:", t2.error.code, t2.error.message);
console.log("Recalled:", t2.result);
await second.dispose();
