// Needs: an OpenRouter API key in OPENROUTER_API_KEY
import { Agent } from "loopzero-sdk";
import { Workflow, agentStep, fn } from "loopzero-sdk/workflow";
import { z } from "zod";

// 1. An agent that labels a ticket. Its reply is the classify step's output.
const classifier = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY, // only LOOPZERO_API_KEY is read from the environment on its own
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "Answer with one word: billing, shipping or other.",
});

// 2. Declare the steps. Each step gets the previous step's output as its input.
// The SDK only calls inputSchema.safeParse(). If your project's zod is older than the zod
// loopzero-sdk depends on, the two ZodType declarations differ; the cast keeps tsc quiet.
type SdkInputSchema = Parameters<typeof Workflow.create>[0]["inputSchema"];
const ticketInput = z.object({ text: z.string().min(1) }) as unknown as SdkInputSchema;

const triage = Workflow.create({
  name: "ticket-triage",
  inputSchema: ticketInput,
})
  // A plain function step: no model call.
  .then(fn("normalize", (input: { text: string }) => input.text.trim().replace(/\s+/g, " ")))
  // An agent step: renders a prompt from the input, calls agent.send(), outputs the reply text.
  .then(agentStep("classify", classifier, (text) => `Classify this ticket: ${String(text)}`))
  // A model may answer "Billing." or "This is billing.": keep the first known label in the reply.
  .then(fn("label", (reply) => /\b(billing|shipping|other)\b/.exec(String(reply).toLowerCase())?.[1] ?? "other"))
  // Route on the label. The first predicate that returns true wins.
  .branch(
    [[(label) => label === "billing", [fn("to-billing", () => "queue: billing")]]],
    { id: "route", fallback: [fn("to-general", () => "queue: general")] },
  )
  .commit();

// 3. Run it. run() resolves with the run record; it does not throw when a step fails.
const run = await triage.run({ text: "  I was charged   twice this month " });
console.log("status:", run.status);
console.log("output:", run.output);
// With no key at all, Agent.create above throws before this point. When the model call itself
// fails (a rejected login, a rate limit), the run record says why.
if (run.status === "failed") console.log("why:   ", run.error?.name, run.error?.message);
for (const step of run.stepResults) {
  const shown = step.kind === "agent" ? "(the model's reply)" : JSON.stringify(step.output);
  console.log(`  ${step.stepId.padEnd(10)} ${step.kind.padEnd(7)} ${step.status} ${shown}`);
}

// 4. Invalid input fails before the first step runs. The error is a plain { name, message }.
const bad = await triage.run({ text: "" });
console.log("\nstatus:", bad.status);
console.log("error: ", bad.error?.name);
console.log("steps run:", bad.stepResults.length);

await classifier.dispose();
