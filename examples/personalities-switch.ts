// Scripted model: none is called. usePersonality only reads files, and the loopzero_test_ key keeps Agent.create offline.
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { Agent } from "loopzero-sdk";
import { ConfigurationError } from "loopzero-sdk/errors";

// A throwaway project with two personality files.
const cwd = await mkdtemp(join(tmpdir(), "personalities-"));
// The agent also reads ~/.loopzero/personalities/. Point HOME at the temporary folder so files
// in your real home folder cannot change the output.
process.env.HOME = cwd;
const folder = join(cwd, ".loopzero", "personalities");
await mkdir(folder, { recursive: true });
await writeFile(
  join(folder, "code-review.md"), // the file name does not have to match `name`
  `---
name: reviewer
description: A terse, exacting code reviewer.
tools: [read_file, grep]
tags: [engineering, review]
---
You are a senior code reviewer. Be terse. Flag correctness and security issues first.
`,
);
await writeFile(
  join(folder, "teacher.md"),
  `---
name: teacher
description: Explains slowly, with one example per idea.
---
You are a patient teacher. Explain one idea at a time and give an example for each.
`,
);

const agent = await Agent.create({
  apiKey: "loopzero_test_personalities",
  model: { id: "openai/gpt-4o-mini" },
  local: { cwd, sessionDir: join(cwd, "sessions") }, // keep session files in the temporary folder
});

console.log("supports usePersonality:", agent.supports("usePersonality"));

const reviewer = await agent.usePersonality?.("reviewer");
console.log("name:        ", reviewer?.name);
console.log("description: ", reviewer?.description);
console.log("tools:       ", reviewer?.tools?.join(", "));
console.log("tags:        ", reviewer?.tags?.join(", "));
console.log("model:       ", reviewer?.model);
console.log("source:      ", reviewer?.source);
console.log("file:        ", basename(reviewer?.sourcePath ?? ""));
console.log("systemPrompt:", reviewer?.systemPrompt);

const teacher = await agent.usePersonality?.("teacher");
console.log("\nswitched to: ", teacher?.name, "| tools:", teacher?.tools);

const cleared = await agent.usePersonality?.("none");
console.log("cleared:     ", cleared);

try {
  await agent.usePersonality?.("pirate");
} catch (error) {
  if (!(error instanceof ConfigurationError)) throw error;
  console.log(`\n${error.code}: ${error.message}`);
}

await agent.dispose?.();
