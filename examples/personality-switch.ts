import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";

// A throwaway project with one personality file.
const cwd = await mkdtemp(join(tmpdir(), "loopzero-personality-"));
const personalities = join(cwd, ".loopzero", "personalities");
await mkdir(personalities, { recursive: true });
await writeFile(
  join(personalities, "reviewer.md"),
  `---
name: reviewer
description: A terse, exacting code reviewer.
tags: [engineering, review]
---
You are a senior code reviewer. Be terse. Flag correctness and security issues first.
`,
);

const agent = await Agent.create({
  apiKey: "loopzero_test_persona",             // fixture key — no LLM
  model: { id: "openai/gpt-4o-mini" },
  local: { cwd, settingSources: ["project"] },
});

const preset = await agent.usePersonality?.("reviewer");
console.log("name:       ", preset?.name);
console.log("description:", preset?.description);
console.log("tags:       ", preset?.tags?.join(", "));
console.log("source:     ", preset?.source);

await agent.dispose?.();
