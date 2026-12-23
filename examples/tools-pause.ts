// Needs: an OpenAI API key in LOOPZERO_API_KEY
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, type CustomTool } from "loopzero-sdk";
import { z } from "zod";

// Keep the agent registry, run summaries and memory out of ~/.loopzero.
process.env.LOOPZERO_HOME = mkdtempSync(join(tmpdir(), "loopzero-home-"));
delete process.env.LOOPZERO_STATE_DIR;

// A tool that pauses its own call until a person confirms it with a 4-digit PIN.
let handlerRuns = 0;
const transfer: CustomTool = {
  name: "transfer_money",
  description: "Transfer money to an account. The tool asks a person to confirm each transfer.",
  inputSchema: {
    type: "object",
    properties: { to: { type: "string" }, amount: { type: "number" } },
    required: ["to", "amount"],
  },
  handler: (input, ctx) => {
    const { to, amount } = input as { to: string; amount: number };
    handlerRuns++;
    // First run: no resumeData yet, so pause. suspend() never returns.
    if (ctx?.resumeData === undefined) ctx?.suspend?.({ question: `Send ${amount} EUR?` });
    return `Sent ${amount} EUR to ${to}.`;
  },
  // What the person must send back to resume the call.
  resumeSchema: z.object({ pin: z.string().regex(/^\d{4}$/) }),
};

const agent = await Agent.create({
  model: { id: "openai/gpt-4o-mini" },
  local: {
    cwd: mkdtempSync(join(tmpdir(), "loopzero-")),
    sessionDir: mkdtempSync(join(tmpdir(), "loopzero-sessions-")),
  },
  systemPrompt: "Use transfer_money for every transfer. Do not ask the user to confirm; the tool does that.",
  tools: [transfer],
});

// 1. The run ends "deferred" on the paused call.
const first = await (await agent.send("Transfer 40 EUR to account DE12.")).wait();
console.log("first run:", first.status);
const waiting = first.deferredToolCalls?.[0];
if (!waiting) throw new Error("the model did not call transfer_money");
console.log("waiting:", waiting.toolName, "amount", waiting.input.amount);
console.log("payload:", JSON.stringify(waiting.suspended?.payload));

// 2. resumeData that fails resumeSchema is refused before anything is written.
try {
  await agent.send("", { toolDecisions: [{ toolUseId: waiting.toolUseId, behavior: "allow", resumeData: { pin: "12" } }] });
} catch (error) {
  console.log("bad resume:", (error as Error & { code?: string }).code);
}

// 3. A valid decision runs the tool again with the same input and ctx.resumeData set.
const second = await (
  await agent.send("", { toolDecisions: [{ toolUseId: waiting.toolUseId, behavior: "allow", resumeData: { pin: "1234" } }] })
).wait();
console.log("second run:", second.status);
console.log("handler runs:", handlerRuns);
console.log("reply is text:", typeof second.result === "string" && second.result.length > 0);

await agent.dispose();
