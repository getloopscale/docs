import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Agent } from "loopzero-sdk";

// 1. A tiny project with two rule files under .loopzero/rules/.
const cwd = await mkdtemp(join(tmpdir(), "loopzero-rules-example-"));
await mkdir(join(cwd, ".loopzero", "rules"), { recursive: true });
await writeFile(
  join(cwd, ".loopzero", "rules", "always.md"),
  "---\nalwaysApply: true\n---\nUse tabs, not spaces.",
);
await writeFile(
  join(cwd, ".loopzero", "rules", "api.md"),
  "---\ndescription: API endpoint rules\npaths:\n  - src/api/**/*.ts\n---\nEvery endpoint must validate its input.",
);

const agent = await Agent.create({
  apiKey: "loopzero_test_rules",               // fixture key — deterministic, no LLM
  model: { id: "openai/gpt-4o-mini" },
  local: { cwd, settingSources: ["project"] },
  context: { manager: "file" },
});

const activeFiles = async (): Promise<string[]> =>
  (await agent.context!.snapshot()).sources.map((s) => (s.path ?? "").split("/").slice(-2).join("/"));

// 2. Working on an API file → the API rule activates.
await (await agent.send("Add an endpoint.", { contextPaths: ["src/api/users.ts"] })).wait();
const withApiScope = await activeFiles();
console.log("in scope [src/api/users.ts] ->", withApiScope);

// 3. Working on a UI file → the API rule stays dormant; the always-on rule remains.
await (await agent.send("Tweak the button.", { contextPaths: ["src/ui/button.tsx"] })).wait();
const withUiScope = await activeFiles();
console.log("in scope [src/ui/button.tsx] ->", withUiScope);

await agent.dispose();
