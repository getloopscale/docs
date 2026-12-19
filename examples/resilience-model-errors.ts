/**
 * Test how an agent handles model errors: a scripted server answers with HTTP errors, and the
 * output shows which ones the SDK retried, which it gave up on, and when the key pool's breaker opened.
 */
// Scripted model: a real provider cannot be made to return a 503, a 429 or a 400 on demand.
import { Agent, type RunEvent } from "loopzero-sdk";
import { type ScriptedStep, startScriptedModelServer } from "loopzero-sdk/testing";

async function scenario(label: string, steps: ScriptedStep[]): Promise<void> {
  const server = await startScriptedModelServer({ steps });
  const agent = await Agent.create({ apiKey: "test", model: server.model });
  const events: RunEvent[] = [];
  const result = await (await agent.send("Hello", { onRunEvent: (e) => events.push(e) })).wait();
  const rateLimits = events.filter((e) => e.type === "rate_limit").map((e) => JSON.stringify(e));
  console.log(`${label}: ${result.status}, ${server.requests.length} model request(s)`);
  if (result.error) console.log(`  error: ${result.error.code}, cause ${(result.error.cause as Error).name}`);
  if (rateLimits.length) console.log(`  events: ${rateLimits.join(" ")}`);
  await agent.dispose();
  await server.close();
}

await scenario("503 then a reply", [{ error: { status: 503 } }, { text: "Hi." }]);
await scenario("429 with Retry-After: 1", [{ error: { status: 429, retryAfterSeconds: 1 } }, { text: "Hi." }]);
await scenario("400", [{ error: { status: 400 } }, { text: "never sent" }]);
await scenario("500 three times", [{ error: { status: 500 } }, { error: { status: 500 } }, { error: { status: 500 } }]);

// Two keys for one provider make a pool, and a pool has a circuit breaker. Three consecutive
// 500s that reach the pool open it (a 401 or 403 rotates keys and does not count), and the
// next send fails without a request.
const server = await startScriptedModelServer({
  steps: [{ error: { status: 500 } }, { error: { status: 500 } }, { error: { status: 500 } }, { text: "unused" }],
});
const agent = await Agent.create({
  model: { id: "openai/gpt-4o-mini", url: `${server.url}/v1` },
  providers: {
    routes: [{ capability: "chat", provider: "openai" }],
    apiKeys: { openai: ["sk-scripted-key-aaaaaaaa", "sk-scripted-key-bbbbbbbb"] },
  },
});
for (const send of [1, 2]) {
  const result = await (await agent.send("Hello")).wait();
  console.log(`pool send ${send}: ${result.error?.code}, ${server.requests.length} request(s) so far`);
}
await agent.dispose();
await server.close();
