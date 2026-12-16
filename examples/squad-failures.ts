import { createServer } from "node:http";
import { Agent, Squad } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// 1. A member fails: the first model turn answers, the second gets HTTP 400.
const model = await startScriptedModelServer({
  steps: [{ text: "three ideas" }, { error: { status: 400, body: { error: { message: "bad request" } } } }],
});
const ideas = await Agent.create({ apiKey: "test", model: model.model });
const pick = await Agent.create({ apiKey: "test", model: model.model });
const polish = await Agent.create({ apiKey: "test", model: model.model });

const failed = await Squad.create({ agents: [ideas, pick, polish] }).run("Name a focus app.");
console.log("status:", failed.status, "| result:", failed.result);
for (const step of failed.steps) {
  console.log(` ${step.stepId} ${step.status}`, step.error ? `${step.error.name}: ${step.error.message}` : step.output);
}
console.log(" steps recorded:", failed.steps.length, "of 3");

// 2. A member hangs: a server that accepts the request and never answers.
const silent = createServer(() => {});
await new Promise<void>((resolve) => silent.listen(0, "127.0.0.1", resolve));
const { port } = silent.address() as { port: number };
const slow = await Agent.create({ apiKey: "test", model: { id: "lmstudio/slow", url: `http://127.0.0.1:${port}` } });

const timedOut = await Squad.create({ agents: [slow] }).run("Hello?", { timeoutMs: 300 });
console.log("status:", timedOut.status, "| timedOut:", timedOut.timedOut);
console.log(` ${timedOut.steps[0]?.stepId} ${timedOut.steps[0]?.status} ${timedOut.steps[0]?.error?.message}`);

// 3. The input is converted with String(): an object reaches the model as "[object Object]".
const echo = await startScriptedModelServer({ steps: [{ text: "ok" }] });
const reader = await Agent.create({ apiKey: "test", model: echo.model });
await Squad.create({ agents: [reader] }).run({ topic: "tides" });
console.log("the model received:", JSON.stringify(echo.requests[0]?.messages.at(-1)?.content));

await Promise.all([ideas, pick, polish, slow, reader].map((agent) => agent.dispose()));
await Promise.all([model.close(), echo.close()]);
silent.closeAllConnections();
silent.close();
