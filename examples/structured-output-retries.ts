import { Agent, GenerateObjectError } from "loopzero-sdk";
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
      schema: Ticket,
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
const second = retried.requests[1]?.messages ?? [];
console.log("                  the retry sends:");
for (const m of second) console.log(`    ${m.role.padEnd(10)}${JSON.stringify(String(m.content).slice(0, 60))}`);
await retried.close();

// Both calls invalid: the three errorStrategy values.
await (await attempt("throw (default) ", [invalid, invalid])).close();
await (await attempt("return-partial  ", [invalid, invalid], { errorStrategy: "return-partial" })).close();
await (await attempt("return-raw      ", [invalid, invalid], { errorStrategy: "return-raw" })).close();

// The model answers in text twice and never calls the tool.
await (await attempt("no tool call    ", [{ text: "Here is the ticket." }, { text: "Done." }])).close();
