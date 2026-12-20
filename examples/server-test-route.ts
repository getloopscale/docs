// Scripted model: this example tests an HTTP route offline, so every model reply is fixed in advance.
import { once } from "node:events";
import { mkdtempSync } from "node:fs";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// Cast so the types line up when your project's zod types differ from the ones the SDK was built with.
type ToolInputSchema = Parameters<typeof Tool.create>[0]["inputSchema"];

// Three model turns, used in order: a tool call, the reply after it, then a provider 401.
const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "my_account", input: {} }] },
    { text: "You are on the pro plan." },
    { error: { status: 401, body: { error: { message: "Incorrect API key provided", code: "invalid_api_key" } } } },
  ],
});

// --- The app under test: one agent per user, and a tool that reads the user from the send context.
const dir = mkdtempSync(join(tmpdir(), "server-test-route-"));
// Keep the SDK's registry and run notes in the temporary folder too, not under ~/.loopzero.
process.env.LOOPZERO_STATE_DIR = join(dir, "state");
process.env.LOOPZERO_HOME = join(dir, "home");
const accounts = new Map([["u_1", { name: "Ada", plan: "pro" }]]);
const toolSaw: unknown[] = [];

const myAccount = Tool.create({
  name: "my_account",
  description: "Return the signed-in user's name and plan.",
  inputSchema: z.object({}) as unknown as ToolInputSchema,
  handler: async (_input, ctx) => {
    const { userId } = ctx?.context as { userId: string };
    toolSaw.push(userId);
    return JSON.stringify(accounts.get(userId) ?? null);
  },
});

const pool = Agent.sessionPool({
  open: () => ({
    apiKey: "test",
    model: model.model,
    tools: [myAccount],
    local: { cwd: dir, sessionDir: dir },
  }),
});

async function readJson(req: IncomingMessage): Promise<{ message?: unknown }> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

const server = createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  const userId = String(req.headers["x-user-id"]);
  const { message } = await readJson(req);
  if (typeof message !== "string" || message.trim() === "") {
    res.writeHead(400).end(JSON.stringify({ error: "message must be a non-empty string" }));
    return;
  }
  const lease = await pool.lease(encodeURIComponent(userId));
  try {
    const result = await (await lease.agent.send(message, { context: { userId } })).wait();
    if (result.status !== "finished") {
      res.writeHead(502).end(JSON.stringify({ error: result.error?.code ?? "run_failed" }));
      return;
    }
    res.writeHead(200).end(JSON.stringify({ reply: result.result ?? "" }));
  } finally {
    lease.release();
  }
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/chat`;

// --- The test: requests as a client sends them, then checks on what the model and the tool saw.
async function post(userId: string, message: string): Promise<string> {
  const response = await fetch(url, { method: "POST", headers: { "x-user-id": userId }, body: JSON.stringify({ message }) });
  return `${response.status} ${await response.text()}`;
}

console.log("1.", await post("u_1", "Which plan am I on?"));
console.log("   model calls so far:", model.requests.length);
console.log("   the tool saw user:", toolSaw.join(", "));
console.log("   the model was sent the user id:", JSON.stringify(model.requests).includes("u_1"));

console.log("2.", await post("u_1", ""));
console.log("   model calls so far:", model.requests.length);

console.log("3.", await post("u_1", "And my name?"));
console.log("   model calls so far:", model.requests.length);

// Throws UnconsumedModelStepsError if the route made fewer model calls than scripted.
model.assertConsumed();
console.log("all scripted replies used");

server.close();
await pool.disposeAll();
await model.close();
