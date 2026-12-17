// Scripted model: this example prints the exact system prompt the SDK sends, so it needs a local
// model that records every request it gets and answers the same way on every run.
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, Skill } from "loopzero-sdk";
import { writeProjectInstructions } from "loopzero-sdk/project";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A throwaway project folder with a LOOPZERO.md in it.
const cwd = await mkdtemp(join(tmpdir(), "prompts-assembled-"));
await writeProjectInstructions(cwd, "Use pnpm, never npm.");

const model = await startScriptedModelServer({
  steps: [{ text: "ok" }, { text: "ok" }, { text: "ok" }],
});

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  local: { cwd, settingSources: ["project"] },
  context: {}, // load LOOPZERO.md into a <context> block
  memory: { enabled: true }, // recall facts into a <memory> block
  skills: {
    inline: [
      Skill.create({
        name: "release",
        description: "Cut a release, from the changelog to the tag.",
        instructions: "1. Run the tests.\n2. Tag the release.",
      }),
    ],
  },
  systemPrompt: (ctx) =>
    `You are the release assistant. You can use ${ctx.skills.length} skill(s). Answer in one sentence.`,
});

// The system message of the request the model received for one send.
function systemPromptOf(request: number): string {
  const message = model.requests[request]?.messages.find((m) => m.role === "system");
  return message === undefined ? "(no system message)" : String(message.content);
}

// 1. The resolver's prompt, with every block the agent's options turn on.
await (
  await agent.send("Remember: releases go out on Tuesdays.", {
    currentTime: { timeZones: ["UTC"], now: () => new Date("2026-12-14T09:41:00Z") },
  })
).wait();
console.log("=== send 1: resolver ===");
console.log(systemPromptOf(0));
console.log("roles:", model.requests[0]?.messages.map((m) => m.role).join(", "));

// 2. A per-send string replaces only the agent's own prompt. The blocks stay.
await (await agent.send("When do releases go out?", { systemPrompt: "Reply in French." })).wait();
console.log("\n=== send 2: override ===");
console.log(systemPromptOf(1).split("\n\n").at(-1));

// 3. An empty string removes the agent's own prompt and keeps the blocks.
await (await agent.send("When do releases go out?", { systemPrompt: "" })).wait();
console.log("\n=== send 3: empty override ===");
console.log("ends with the <memory> block:", systemPromptOf(2).endsWith("</memory>"));

model.assertConsumed();
await agent.dispose();
await model.close();
