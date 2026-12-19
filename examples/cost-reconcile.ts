// Needs: a ChatGPT login stored in LOOPZERO_AUTH_HOME (or an OpenAI key, see below).
// Calls openai-chatgpt/gpt-6-luna with the ChatGPT login stored in LOOPZERO_AUTH_HOME.
// For an OpenAI key instead, set model to "openai/gpt-4o-mini" and add apiKey: process.env.OPENAI_API_KEY.
import {
  Agent,
  Budget,
  chargeAndCheckThresholds,
  createCounterBudgetTracker,
  preflightCheck,
  type CustomTool,
  type RunUsageRecord,
} from "loopzero-sdk";

// A plain tool with a JSON Schema input, so the example needs no schema library.
const getTime: CustomTool = {
  name: "get_time",
  description: "Current time.",
  inputSchema: { type: "object", properties: {} },
  handler: async () => "12:00",
};

const records: RunUsageRecord[] = [];
const tracker = createCounterBudgetTracker({ maxTokens: 100_000 });
const budget = Budget.create({ name: "daily", scope: "process", mode: "block", limits: [{ window: "1d", limitUsd: 2 }] });

const agent = await Agent.create({
  model: "openai-chatgpt/gpt-6-luna",
  systemPrompt: "Always call get_time before you answer a question about the time.",
  tools: [getTime],
  budgetTracker: tracker,
  local: { usageStore: { appendUsage: async (record) => void records.push(record) } },
});

preflightCheck("daily", 0.01);
const result = await (await agent.send("What time is it?")).wait();
await agent.dispose(); // the usage record is appended after wait() resolves; dispose waits for it

const usage = result.usage;
if (usage === undefined) {
  // No call reported usage: a missing login, a refused run, or a provider that sent no counts.
  console.log("status:", result.status, "error:", result.error?.code, "-", result.error?.message);
  process.exit(1);
}
const prompt = usage.inputTokens + (usage.cacheReadTokens ?? 0) + (usage.cacheWriteTokens ?? 0);
// Calls that reported usage: requests is there only when two or more did.
const calls = usage.requests?.length ?? 1;
// A model the price table does not know has cost "unknown": price it with your own rates (USD per million tokens).
const usd = result.cost?.amountUsd ?? (prompt * 0.15 + usage.outputTokens * 0.6) / 1_000_000;
await chargeAndCheckThresholds("daily", usd);

const total = tracker.getTotal();
console.log("status:", result.status);
console.log("cost status:", result.cost?.status);
// Token counts change from run to run, so the program prints checks instead of counts.
console.log("totalTokens is input + output:", usage.totalTokens === usage.inputTokens + usage.outputTokens);
console.log("tracker tokens = prompt + output:", total.tokens === prompt + usage.outputTokens);
// This check holds only for a run that ended on its own, with every call reporting usage, no request
// processor and no late steered message. When the tracker refuses a call (here, at or above 100000 tokens),
// iterations can equal the call count, so false then is expected and is no accounting error.
console.log("tracker iterations = model calls - 1:", total.iterations === calls - 1);
console.log("one usage record for this run:", records.length === 1 && records[0]!.runId === result.id);
console.log("record usage = result.usage:", JSON.stringify(records[0]!.usage) === JSON.stringify(usage));
console.log("record cost = result.cost:", JSON.stringify(records[0]!.cost) === JSON.stringify(result.cost));
console.log("budget charged = usd:", budget.spentIn("1d") === usd);
