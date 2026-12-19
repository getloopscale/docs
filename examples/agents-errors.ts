import { Agent } from "loopzero-sdk";
import { LoopZeroAgentError } from "loopzero-sdk/errors";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Every call below fails before any model request, so this program calls no model.
// The ChatGPT login provider takes no API key, so Agent.create succeeds without one.
const cwd = mkdtempSync(join(tmpdir(), "agents-errors-")); // a fresh workspace, so no agent ID is taken yet
const base = { model: "openai-chatgpt/gpt-6-luna" };

async function show(label: string, call: () => Promise<unknown>) {
  try {
    await call();
    console.log(`${label}: no error`);
  } catch (error) {
    const e = error as LoopZeroAgentError;
    console.log(`${label}: ${e.constructor.name} ${e.code ?? "(no code)"}`);
  }
}

await show("local without a model", () => Agent.create({ local: { cwd } }));
await show("local and cloud", () => Agent.create({ ...base, local: { cwd }, cloud: {} }));
await show("bad promptCache", () =>
  Agent.create({ ...base, local: { cwd }, sendDefaults: { promptCache: { ttl: "2h" as "1h" } } }));

const agent = await Agent.create({ ...base, agentId: "billing", local: { cwd } });
await show("same agentId again", () => Agent.create({ ...base, agentId: "billing", local: { cwd } }));
await agent.dispose();
await show("send after dispose", () => agent.send("Hello"));

await show("resume an unknown ID", () => Agent.resume("nobody", { ...base, local: { cwd } }));
await show("batch with an empty prompt", () => Agent.batch(["Hello", ""], { ...base, local: { cwd } }));
await show("batch with concurrency 0", () => Agent.batch(["Hello"], { ...base, concurrency: 0, local: { cwd } }));
