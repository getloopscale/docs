import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { z } from "zod";
import { Subscription, subscribe } from "loopzero-sdk/subscription";
import { mountSubscriptions } from "loopzero-sdk/subscription/server";

// The events the handler serves, in order. seq is the resume token.
const events = [1, 2, 3, 4, 5].map((seq) => ({ seq, text: `event ${seq}` }));
let failOnce = true;

const feed = Subscription.create({
  // The input needs no field for the token: it arrives in ctx.lastEventId.
  input: z.object({ topic: z.string() }),
  output: z.object({ seq: z.number(), text: z.string() }),
  async *handler(input, ctx) {
    console.log(`handler starts: input=${JSON.stringify(input)} ctx.lastEventId=${ctx.lastEventId ?? "-"}`);
    // The subscribe client sends the last id on a reconnect; another client sends a Last-Event-ID header.
    const after = Number(ctx.lastEventId ?? 0);
    for (const event of events.filter((e) => e.seq > after)) {
      if (failOnce && event.seq === 3) {
        failOnce = false;
        throw new Error("lost the database connection"); // the client reconnects
      }
      yield ctx.tracked(String(event.seq), event);
    }
  },
});

const mounted = await mountSubscriptions({ subscriptions: { feed } });
const server = createServer((req, res) => void mounted.handleSseRequest(req, res));
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

console.log("--- subscribe client");
for await (const frame of subscribe("feed", { topic: "orders" }, { baseUrl, transport: "sse", retryDelayMs: () => 100 })) {
  console.log("frame:", JSON.stringify(frame));
}

console.log("--- plain HTTP with a Last-Event-ID header");
const url = `${baseUrl}/api/subscriptions/feed?input=${encodeURIComponent(JSON.stringify({ topic: "orders" }))}`;
const response = await fetch(url, { headers: { "last-event-id": "4" } });
console.log(await response.text());

server.close();
server.closeAllConnections();
