import { Agent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { Workflow, agentStep, fn } from "loopzero-sdk/workflow";
import { z } from "zod";

// 1. A local model that answers one turn, so the example runs without an API key.
//    Replace `apiKey` and `model` with a real provider to run it against a model.
const model = await startScriptedModelServer({ steps: [{ text: "billing" }] });
const classifier = await Agent.create({
  apiKey: "test",
  model: model.model,
  systemPrompt: "Answer with one word: billing, shipping or other.",
});

// 2. Declare the steps. Each step gets the previous step's output as its input.
const triage = Workflow.create({
  name: "ticket-triage",
  inputSchema: z.object({ text: z.string().min(1) }),
})
  // A plain function step: no model call.
  .then(fn("normalize", (input: { text: string }) => input.text.trim().replace(/\s+/g, " ")))
  // An agent step: renders a prompt from the input, calls agent.send(), outputs the reply text.
  .then(agentStep("classify", classifier, (text) => `Classify this ticket: ${String(text)}`))
  // Route on the reply. The first predicate that returns true wins.
  .branch(
    [[(label) => String(label).trim() === "billing", [fn("to-billing", () => "queue: billing")]]],
    { id: "route", fallback: [fn("to-general", () => "queue: general")] },
  )
  .commit();

// 3. Run it. run() resolves with the run record; it does not throw when a step fails.
const run = await triage.run({ text: "  I was charged   twice this month " });
console.log("status:", run.status);
console.log("output:", run.output);
for (const step of run.stepResults) {
  console.log(`  ${step.stepId.padEnd(10)} ${step.kind.padEnd(7)} ${step.status} ${JSON.stringify(step.output)}`);
}

// 4. Invalid input fails before the first step runs. The error is a plain { name, message }.
const bad = await triage.run({ text: "" });
console.log("\nstatus:", bad.status);
console.log("error: ", bad.error?.name);
console.log("steps run:", bad.stepResults.length);

model.assertConsumed();
await classifier.dispose();
await model.close();
