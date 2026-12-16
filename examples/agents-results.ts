import { Agent, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

const lookup = Tool.create({
  name: "lookup",
  description: "Look something up.",
  inputSchema: z.object({ page: z.number() }),
  handler: async ({ page }) => `page ${page}`,
});
const lookups = (count: number) =>
  Array.from({ length: count }, (_, page) => ({ toolCalls: [{ name: "lookup", input: { page } }] }));

// 1. The provider refuses the key. wait() resolves; it does not throw.
{
  const model = await startScriptedModelServer({ steps: [{ error: { status: 401 } }] });
  const agent = await Agent.create({ apiKey: "test", model: model.model });
  const result = await (await agent.send("Hello")).wait();
  console.log("401        ->", result.status, result.error?.code, result.error?.cause?.constructor.name);
  await agent.dispose();
  await model.close();
}

// 2. The same failure with throwOnError: wait() rejects with the typed error.
{
  const model = await startScriptedModelServer({ steps: [{ error: { status: 401 } }] });
  const agent = await Agent.create({ apiKey: "test", model: model.model, throwOnError: true });
  try {
    await (await agent.send("Hello")).wait();
  } catch (error) {
    console.log("throwOnError -> rejected with", (error as Error).constructor.name);
  }
  await agent.dispose();
  await model.close();
}

// 3. A 500 before any output is retried, so the run still finishes.
{
  const model = await startScriptedModelServer({ steps: [{ error: { status: 500 } }, { text: "Hi!" }] });
  const agent = await Agent.create({ apiKey: "test", model: model.model });
  const result = await (await agent.send("Hello")).wait();
  console.log("500, retry  ->", result.status, JSON.stringify(result.result), "after", model.requests.length, "requests");
  await agent.dispose();
  await model.close();
}

// 4. The model keeps calling tools past maxIterations.
{
  const model = await startScriptedModelServer({ steps: [...lookups(5), { text: "Done: 5 pages read." }] });
  const agent = await Agent.create({ apiKey: "test", model: model.model, tools: [lookup] });
  const result = await (await agent.send("Read every page.", { maxIterations: 1 })).wait();
  console.log("limit      ->", result.status, result.error?.code, "stoppedAtIterationLimit:", result.stoppedAtIterationLimit);

  // runToCompletion sends a continuation prompt until a round ends cleanly.
  const done = await agent.runToCompletion!("Read every page.", { sendOptions: { maxIterations: 1 } });
  console.log("continued  ->", done.terminal, "after", done.rounds, "continuation round(s):", done.lastResult.result);
  await agent.dispose();
  await model.close();
}

// 5. Cancel a run while a tool is working. The tool's signal fires.
{
  const model = await startScriptedModelServer({ steps: [{ toolCalls: [{ name: "slow", input: {} }] }] });
  let toolSawAbort = false;
  const slow = Tool.create({
    name: "slow",
    description: "A slow job.",
    inputSchema: z.object({}),
    handler: (_input, ctx) =>
      new Promise<string>((resolve) => {
        ctx?.signal?.addEventListener("abort", () => {
          toolSawAbort = true;
          resolve("stopped");
        });
      }),
  });
  const agent = await Agent.create({ apiKey: "test", model: model.model, tools: [slow] });
  const run = await agent.send("Start the job.");
  const statuses: string[] = [];
  run.onDidChangeStatus((status) => statuses.push(status));
  setTimeout(() => void run.cancel(), 200);
  const result = await run.wait();
  console.log("cancel     ->", result.status, "tool saw abort:", toolSawAbort, "statuses:", statuses.join(" > "));
  await agent.dispose();
  await model.close();
}
