// Scripted model: a real model cannot be made to fail validation on cue, and this test needs every retry path.
import { Agent, GenerateObjectError, type GenerateObjectOptions } from "loopzero-sdk";
import { type ScriptedStep, startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

const Ticket = z.object({
  title: z.string(),
  priority: z.enum(["low", "high"]),
  tags: z.array(z.string()),
});

// "urgent" is not in the enum, so this call fails validation.
const invalid: ScriptedStep = {
  toolCalls: [{ name: "output", input: { title: "SSO login fails", priority: "urgent", tags: ["auth"] } }],
};
const valid: ScriptedStep = {
  toolCalls: [{ name: "output", input: { title: "SSO login fails", priority: "high", tags: ["auth"] } }],
};

async function attempt(label: string, steps: ScriptedStep[], options: { errorStrategy?: "throw" | "return-partial" | "return-raw" } = {}) {
  const model = await startScriptedModelServer({ steps });
  try {
    const { object, raw } = await Agent.generateObject({
      apiKey: "test",
      model: model.model,
      local: { cwd: process.cwd() },
      // The cast lets this file type-check when the project resolves a different zod copy than loopzero-sdk.
      schema: Ticket as GenerateObjectOptions<any>["schema"],
      prompt: "Users who sign in with SSO get a blank page.",
      memory: { enabled: false },
      ...options,
    });
    console.log(`${label}: object ${JSON.stringify(object)}`);
    if (JSON.stringify(raw) !== JSON.stringify(object)) console.log(`${" ".repeat(label.length)}  raw    ${JSON.stringify(raw)}`);
  } catch (error) {
    if (!(error instanceof GenerateObjectError)) throw error;
    console.log(`${label}: ${error.name} ${error.code}: ${error.message}`);
    const issues = (error.cause as z.ZodError | undefined)?.issues ?? [];
    for (const issue of issues) console.log(`${" ".repeat(label.length)}  ${issue.path.join(".")}: ${issue.message}`);
  }
  console.log(`${" ".repeat(label.length)}  model calls: ${model.requests.length}`);
  return model;
}

// The default budget is one retry: an invalid first call, a valid second one.
const retried = await attempt("retry succeeds  ", [invalid, valid]);
// The whole request body, as the SDK sent it on the OpenAI wire: every message, in full, with tool calls.
type WireMessage = {
  role: string;
  content: unknown;
  tool_call_id?: string;
  tool_calls?: Array<{ id: string; type: string; function: { name: string; arguments: string } }>;
};
const second = (retried.requests[1]?.body?.messages ?? []) as WireMessage[];
console.log("                  the retry sends:");
for (const m of second) {
  const answers = m.tool_call_id ? ` (result of ${m.tool_call_id})` : "";
  console.log(`    ${m.role.padEnd(10)}${JSON.stringify(m.content)}${answers}`);
  for (const call of m.tool_calls ?? []) console.log(`              ${call.id} (type ${JSON.stringify(call.type)}) calls ${call.function.name} with ${call.function.arguments}`);
}
await retried.close();

// Both calls invalid: the three errorStrategy values.
await (await attempt("throw (default) ", [invalid, invalid])).close();
await (await attempt("return-partial  ", [invalid, invalid], { errorStrategy: "return-partial" })).close();
await (await attempt("return-raw      ", [invalid, invalid], { errorStrategy: "return-raw" })).close();

// The model answers in text twice and never calls the tool.
await (await attempt("no tool call    ", [{ text: "Here is the ticket." }, { text: "Done." }])).close();
