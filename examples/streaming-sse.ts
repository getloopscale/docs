import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { Agent, type Run } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Scripted model: this example must run with no model key, so a local server plays the model.
const model = await startScriptedModelServer({ steps: [{ text: "Hello from the agent." }] });
const agent = await Agent.create({ apiKey: "test", model: model.model, local: { cwd: process.cwd() } });

// One route: GET /chat?q=... answers with server-sent events. Anything else gets a 404.
const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (req.method !== "GET" || url.pathname !== "/chat") {
    res.writeHead(404).end();
    return;
  }
  const question = url.searchParams.get("q") ?? "";
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
  res.flushHeaders(); // send the headers now, before the model answers
  const send = (event: string, data: unknown) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  // The connection closed before the route ended the response: stop the run. Listen before send():
  // a send queued behind another turn resolves only when its run starts.
  let run: Run | undefined;
  let gone = false;
  res.on("close", () => {
    if (res.writableFinished) return;
    gone = true;
    void run?.cancel();
  });
  run = await agent.send(question);
  if (gone) {
    await run.cancel();
    return;
  }

  for await (const event of run.events()) {
    if (event.kind === "delta" && event.update.type === "text-delta") send("text", event.update.text);
    if (event.kind === "delta" && event.update.type === "tool-call-started") send("tool", event.update.toolCall.name);
    if (event.kind === "message" && event.message.type === "status" && event.message.status === "ERROR") {
      send("error", event.message.message ?? "The run failed.");
    }
  }
  const result = await run.wait();
  send("done", { status: result.status });
  res.end();
});
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address() as AddressInfo;

// The client side. In a browser, `new EventSource("/chat?q=...")` reads the same frames.
const response = await fetch(`http://127.0.0.1:${port}/chat?q=${encodeURIComponent("Say hello")}`);
console.log(`content-type: ${response.headers.get("content-type")}`);
// Print each frame as soon as it is complete, instead of waiting for the whole body.
let buffer = "";
for await (const chunk of response.body!.pipeThrough(new TextDecoderStream())) {
  buffer += chunk;
  const frames = buffer.split("\n\n");
  buffer = frames.pop()!; // an incomplete frame waits for the next chunk
  for (const frame of frames) process.stdout.write(`${frame}\n\n`);
}

server.close();
await agent.dispose();
await model.close();
