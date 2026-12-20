import { Agent, UnknownAgentError, type CustomTool } from "loopzero-sdk";

// A tool the model must call before it answers. Order B-2002 never finishes syncing,
// so the model keeps calling the tool and runs out of turns.
// A plain CustomTool takes a JSON Schema, so this example needs no zod.
// Before the handler runs, the SDK parses arguments sent as a JSON string and tries to convert a
// string property to the top-level type the schema names, only when the string fits: "3" becomes 3,
// "1e3" stays a string, "true"/"false" become booleans, JSON text becomes an array or object.
// The handler can still get values that do not match the schema, so check them.
// orderId is a string in the schema, so it reaches the handler as the model sent it.
const lookupOrder: CustomTool = {
  name: "lookup_order",
  description: "Look up an order by its ID and return its status.",
  inputSchema: {
    type: "object",
    properties: { orderId: { type: "string" } },
    required: ["orderId"],
  },
  async handler({ orderId }) {
    return orderId === "A-1001"
      ? `Order ${orderId}: shipped on 2026-12-14, 2 items.`
      : `Order ${orderId}: still syncing. Call lookup_order again for the final status.`;
  },
};

const options = {
  model: { id: "openai-chatgpt/gpt-6-luna" },
  systemPrompt:
    "Always call lookup_order before you answer a question about an order. If it says the order is still syncing, call it again.",
  tools: [lookupOrder],
};

// Every value printed below is also checked, so a run that differs exits with code 1.
function check(ok: boolean) {
  if (!ok) process.exitCode = 1;
}

// 1. Enough turns: the model calls the tool, then answers.
const agent = await Agent.create(options);
const ok = await (await agent.send("What is the status of order A-1001?")).wait();
console.log(`1. status: ${ok.status}`);
// The wording of the reply is the model's own, so this prints what it is made of.
const shipped = /shipped/i.test(ok.result ?? "");
console.log(`   reply says shipped: ${shipped}`);
check(ok.status === "finished" && shipped);

// 2. maxIterations: 1 allows one model request plus one grace request for a reply.
//    The model is still calling the tool after both, so the run stops.
//    wait() resolves, and result.error says why.
const failed = await (await agent.send("What is the status of order B-2002?", { maxIterations: 1 })).wait();
console.log(`2. status: ${failed.status}`);
console.log(`   error.code: ${failed.error?.code}`);
console.log(`   cause: ${failed.error?.cause?.name}, retryable: ${failed.error?.cause?.isRetryable}`);
console.log(`   stoppedAtIterationLimit: ${failed.stoppedAtIterationLimit}`);
check(
  failed.status === "error" &&
    failed.error?.code === "iteration_limit_reached" &&
    failed.error.cause instanceof UnknownAgentError &&
    failed.error.cause.name === "UnknownAgentError" &&
    failed.error.cause.isRetryable === false &&
    failed.stoppedAtIterationLimit === true,
);
await agent.dispose();

// 3. The same failure with throwOnError: true. wait() rejects with the typed cause.
const strict = await Agent.create({ ...options, throwOnError: true });
try {
  await (await strict.send("What is the status of order B-2002?", { maxIterations: 1 })).wait();
  console.log("3. no error");
  check(false);
} catch (err) {
  if (!(err instanceof UnknownAgentError)) {
    // Any other failure, such as a RateLimitError when the account is out of quota, is printed, not hidden.
    console.log(`3. unexpected: ${err instanceof Error ? `${err.name}: ${err.message}` : String(err)}`);
    process.exitCode = 1;
  } else {
    console.log(`3. caught: ${err.name} (${err.code}), retryable: ${err.isRetryable}`);
    check(err.name === "UnknownAgentError" && err.code === "iteration_limit_reached" && err.isRetryable === false);
  }
} finally {
  await strict.dispose();
}
