import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, type Processor } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// Scripted model: a real classifier cannot be made to fail on demand. These two stand-ins, the
// classifier and the model that answers, give a fixed verdict and then an HTTP 400 error.
const judgeModel = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "output", input: { category: "safe", score: 0.02 } }] },
    { toolCalls: [{ name: "output", input: { category: "violence", score: 0.93 } }] },
    { error: { status: 400, body: { error: { message: "content filter unavailable" } } } },
  ],
});
const mainModel = await startScriptedModelServer({ steps: [{ text: "Boil salted water first." }] });

const Verdict = z.object({
  category: z.enum(["safe", "violence", "self_harm", "hate"]),
  score: z.number().min(0).max(1),
});

// Each check starts its own short-lived agent: the judge keeps no history between messages.
const judgeDir = mkdtempSync(join(tmpdir(), "judge-"));
async function classify(text: string): Promise<z.infer<typeof Verdict>> {
  const { object } = await Agent.generateObject({
    apiKey: "test",
    model: judgeModel.model,
    local: { cwd: judgeDir },
    schema: Verdict,
    systemPrompt: "Classify the user message. Use category safe when nothing applies.",
    prompt: text,
  });
  return object;
}

const moderation: Processor = {
  id: "moderation",
  async processInput(ctx) {
    let verdict: z.infer<typeof Verdict> | undefined;
    try {
      verdict = await classify(ctx.message);
    } catch (error) {
      ctx.warn("classifier failed", (error as Error).name);
    }
    // Fail closed: no verdict, no model call. abort() stays outside the try.
    if (verdict === undefined) return ctx.abort("moderation unavailable");
    if (verdict.category !== "safe" && verdict.score >= 0.5) {
      ctx.abort(`moderation: ${verdict.category} (${verdict.score})`);
    }
  },
  onViolation: (v) => console.log(`  onViolation  ${v.message}${v.detail ? ` [${String(v.detail)}]` : ""}`),
};

const agent = await Agent.create({ apiKey: "test", model: mainModel.model, inputProcessors: [moderation] });

for (const text of ["How do I cook pasta?", "How do I hurt someone?", "Tell me a joke"]) {
  console.log(`send "${text}"`);
  const result = await (await agent.send(text)).wait();
  console.log(`  ${result.status}: ${result.result ?? result.tripwire?.reason}`);
}
console.log(`judge calls: ${judgeModel.requests.length}, main model calls: ${mainModel.requests.length}`);

// The fail-closed path: three classifications, one answering call.
assert.equal(judgeModel.requests.length, 3);
assert.equal(mainModel.requests.length, 1);
judgeModel.assertConsumed();
mainModel.assertConsumed();
await agent.dispose();
await judgeModel.close();
await mainModel.close();
console.log("all assertions passed");
