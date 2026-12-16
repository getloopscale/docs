import { Agent } from "loopzero-sdk";
import { transcriptPath } from "loopzero-sdk/persistence";

const apiKey = process.env.OPENROUTER_API_KEY;
const cwd = process.cwd();
const agentId = `agent-sessions-${Date.now().toString(36)}`;
const sessionDir = "~/.loopzero"; // or "~/.claude" for Claude Code CLI `--continue` interop

// 1. Create + send (plant a fact), then dispose to flush the transcript to disk.
const agent = await Agent.create({
  apiKey,
  model: { id: "openai/gpt-4o-mini" },
  agentId,
  systemPrompt: "You are concise. Remember facts the user tells you.",
  local: { cwd, sessionDir },
});
await (await agent.send("Remember my favorite color is teal. Reply with just: OK.")).wait();
console.log("Transcript:", transcriptPath(sessionDir, cwd, agentId));
await agent.dispose();

// 2. Resume the SAME agentId (a simulated restart) — the transcript rehydrates the history.
const resumed = await Agent.resume(agentId, {
  apiKey,
  model: { id: "openai/gpt-4o-mini" },
  local: { cwd, sessionDir },
});
const recall = await (
  await resumed.send("What is my favorite color? Reply with just the color.")
).wait();
console.log("Recalled across restart:", String(recall.result).trim());
await resumed.dispose();
