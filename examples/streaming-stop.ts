import { Agent, type CustomTool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// The model asks for a slow tool. We cancel the run while the tool is still working.
// Scripted model: this example must run with no model key, so a local server plays the model.
const model = await startScriptedModelServer({
  steps: [{ toolCalls: [{ name: "build_report", input: { quarter: "Q3" } }] }, { text: "never sent" }],
});

// Resolved by the handler once its work is under way, so the example presses Stop at that moment.
let markStarted!: () => void;
const started = new Promise<void>((resolve) => (markStarted = resolve));

// A tool as a plain object with a JSON Schema for its input.
const buildReport: CustomTool = {
  name: "build_report",
  description: "Build the quarterly report. Takes a while.",
  inputSchema: { type: "object", properties: { quarter: { type: "string" } }, required: ["quarter"] },
  handler: (_input, ctx) =>
    new Promise<string>((resolve) => {
      const timer = setTimeout(() => resolve("report ready"), 10_000);
      // Stop the work on cancel. Check `aborted` too: the run may be cancelled before the handler runs.
      const stop = () => {
        clearTimeout(timer);
        console.log("[handler] aborted, timer cleared");
        resolve("stopped");
      };
      if (ctx?.signal?.aborted) return stop();
      ctx?.signal?.addEventListener("abort", stop, { once: true });
      console.log("[handler] working");
      markStarted();
    }),
};

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  tools: [buildReport],
  local: { cwd: process.cwd() },
});

const run = await agent.send("Build the Q3 report.");
run.onDidChangeStatus((status) => console.log(`[status] ${status}`));
void started.then(() => run.cancel()); // the user pressed Stop while the tool works

for await (const message of run.stream()) {
  if (message.type === "tool_call") {
    console.log(`[tool_call] ${message.name} ${message.status} ${JSON.stringify(message.result ?? null)}`);
  } else {
    console.log(`[${message.type}]`);
  }
}

const result = await run.wait();
console.log(`wait(): status=${result.status} result=${String(result.result)}`);

// stream() starts from the first message on every call, so a late reader still sees the run.
const replay = [];
for await (const message of run.stream()) replay.push(message.type);
console.log(`replay: ${replay.join(", ")}`);
console.log(`model requests: ${model.requests.length}`);

await agent.dispose();
await model.close();
