import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { z } from "zod";
import { Subscription, SubscriptionError, subscribe } from "loopzero-sdk/subscription";
import { mountSubscriptions } from "loopzero-sdk/subscription/server";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let stoppedAt: number | undefined; // where a handler noticed its client had gone

// 1. Define the subscription: a typed input and a handler that yields frames.
const countdown = Subscription.create({
  input: z.object({ from: z.number().int().min(1) }),
  output: z.object({ left: z.number(), done: z.boolean() }),
  async *handler(input, ctx) {
    for (let left = input.from; left >= 0; left--) {
      if (ctx.signal.aborted) { // the client went away: stop working
        stoppedAt = left;
        return;
      }
      yield { left, done: left === 0 };
      await sleep(50);
    }
  },
});

// 2. Serve it from a Node http server. The key is the name clients subscribe to.
const mounted = await mountSubscriptions({ subscriptions: { countdown } });
const server = createServer((req, res) => {
  if (req.url?.startsWith("/api/subscriptions/")) return void mounted.handleSseRequest(req, res);
  res.writeHead(404).end();
});
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
console.log("serving:", mounted.loaded);

// 3. Subscribe. The loop ends when the handler returns.
type Frame = { left: number; done: boolean };
for await (const frame of subscribe<{ from: number }, Frame>("countdown", { from: 3 }, { baseUrl, transport: "sse" })) {
  console.log("frame:", frame);
}

// 4. Input that fails the schema is refused before the handler runs.
try {
  for await (const _ of subscribe("countdown", { from: 0 }, { baseUrl, transport: "sse" })) {}
} catch (error) {
  if (error instanceof SubscriptionError) console.log("refused:", error.code, error.message);
}

// 5. Stop early with an AbortSignal. The loop ends quietly and the handler's ctx.signal fires.
const controller = new AbortController();
let received = 0;
for await (const _ of subscribe("countdown", { from: 100 }, { baseUrl, transport: "sse", signal: controller.signal })) {
  received++;
  if (received === 2) controller.abort();
}
await sleep(100);
console.log("client stopped after", received, "frames; handler stopped before sending left:", stoppedAt);

server.close();
server.closeAllConnections();
