import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";

// A throwaway project with three kinds of context file. Creating the agent and reading
// the snapshot reads local files only: no model is called.
const cwd = await mkdtemp(join(tmpdir(), "loopzero-context-"));
await mkdir(join(cwd, ".loopzero", "rules"), { recursive: true });
await writeFile(join(cwd, "LOOPZERO.md"), "# Project\n\nRun `pnpm test` before you commit.\n");
await writeFile(join(cwd, ".loopzero", "rules", "style.md"), "Use tabs for indentation.\n");
await writeFile(join(cwd, "AGENTS.md"), "Instructions written for other agent tools.\n");

const agent = await Agent.create({
  // Scripted model: this example only reads local context files and never sends, so a fixture key keeps it runnable without a model account.
  apiKey: "loopzero_test_context",
  model: { id: "openai/gpt-4o-mini" },
  local: { cwd, settingSources: ["project"] },
  context: { maxTokens: 4_000 },
});

const print = async (label: string) => {
  const snap = await agent.context!.snapshot();
  console.log(`${label} (runtime: ${snap.runtime})`);
  for (const s of snap.sources) console.log(`  ${s.name}  path=${s.path}  status=${s.status}`);
  console.log(`  budget: maxTokens=${snap.budget?.maxTokens} usedTokens=${snap.budget?.usedTokens}`);
};

await print("At create");

// A file added later is not seen until reload().
await writeFile(join(cwd, "LOOPZERO.local.md"), "My own note: I work on the API.\n");
await print("After adding LOOPZERO.local.md");
await agent.reload();
await print("After reload()");

await agent.dispose();
