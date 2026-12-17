// Scripted model: a real model decides on its own whether to write JSON in its text, and this test needs it to.
import { Agent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

const server = await startScriptedModelServer({
  steps: [
    {
      text: 'Draft: {"city":"Oslo","celsius":-3}',
      toolCalls: [{ name: "output", input: { city: "Oslo", celsius: -3, snowing: true } }],
    },
    { text: "Saved." },
  ],
});

for await (const event of Agent.streamObject({
  apiKey: "test",
  model: server.model,
  local: { cwd: process.cwd() },
  memory: { enabled: false },
  schema: z.object({ city: z.string(), celsius: z.number(), snowing: z.boolean() }),
  prompt: "Oslo: minus 3 degrees Celsius, heavy snow.",
})) {
  if (event.type === "partial") console.log(`partial #${event.attempt}`, JSON.stringify(event.partial));
  else console.log("complete", JSON.stringify(event.object));
}

console.log("model calls:", server.requests.length);
server.assertConsumed();
await server.close();
