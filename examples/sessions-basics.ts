// Needs: a model key in LOOPZERO_API_KEY (or pass apiKey to Agent.create and Agent.resume)
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, readSessionMessages } from "loopzero-sdk";
import { transcriptPath } from "loopzero-sdk/persistence";

// Fresh folders for this run. The agent registry and session summaries go under the project's
// state root, ~/.loopzero/projects/<encoded cwd>/ by default; LOOPZERO_STATE_DIR moves it.
// The transcript goes under sessionDir. Leave both out to use ~/.loopzero.
process.env.LOOPZERO_STATE_DIR = mkdtempSync(join(tmpdir(), "state-"));
const cwd = mkdtempSync(join(tmpdir(), "work-"));
const sessionDir = mkdtempSync(join(tmpdir(), "sessions-"));
const agentId = "support-7";

// 1. Create the agent and plant a fact. dispose() waits for the transcript write.
const agent = await Agent.create({
  model: { id: "openai/gpt-4o-mini" },
  agentId,
  systemPrompt: "You are concise. Remember facts the user tells you.",
  local: { cwd, sessionDir },
});
const first = await (await agent.send("Remember my favorite color is teal. Reply with just: OK.")).wait();
// A failed model call (network, login, rate limit) ends with status "error" and stores no reply.
console.log("First run:", first.status + (first.error ? ` (${first.error.message})` : ""));
await agent.dispose();

console.log("Transcript:", transcriptPath(sessionDir, cwd, agentId));
const stored = await readSessionMessages({ sessionId: agentId, cwd, sessionDir });
console.log("Stored messages:", stored.map((message) => message.role).join(", "));

// 2. Resume the same agentId. Pass cwd and sessionDir again: a new process gets neither back.
const resumed = await Agent.resume(agentId, { local: { cwd, sessionDir } });
const recall = await (await resumed.send("What is my favorite color? Reply with just the color.")).wait();
console.log("Resumed run:", recall.status + (recall.error ? ` (${recall.error.message})` : ""));
console.log("Recalled across restart:", String(recall.result).trim().toLowerCase());
await resumed.dispose();
