import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";

// A throwaway project with one context file.
const cwd = await mkdtemp(join(tmpdir(), "loopzero-context-"));
await writeFile(join(cwd, "AGENTS.md"), "# Project context\n\nRun the test suite before shipping.\n");

const agent = await Agent.create({
  apiKey: "loopzero_test_context",             // fixture key — no network, no LLM
  model: { id: "openai/gpt-4o-mini" },
  local: { cwd, settingSources: ["project"] },
  context: {},
});

const snap = await agent.context?.snapshot();
console.log("Runtime:", snap?.runtime);

const agents = snap?.sources?.find((s) => s.name.startsWith("AGENTS.md"));
console.log("AGENTS.md status:", agents?.status ?? "not found");

await agent.dispose?.();
