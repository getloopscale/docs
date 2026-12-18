// Needs: an OpenAI API key in OPENAI_API_KEY
import { Agent } from "loopzero-sdk";
import { CopilotRuntime, defineCopilot } from "loopzero-plugin-copilot";
import { createMemoryRealtimeProvider, defineRoom } from "loopzero-plugin-realtime";
import { z } from "zod";

const room = defineRoom({ id: "release", presence: z.object({ name: z.string().optional() }), broadcast: z.object({ text: z.string() }) });

const helper = defineCopilot({
  id: "helper",
  room,
  agent: {
    name: "Helper",
    model: "openai/gpt-4o-mini",
    apiKey: process.env.OPENAI_API_KEY,
    systemPrompt: "You answer in one short sentence.",
  },
  identity: { name: "Helper", color: "#c4e34f" },
  triggers: [{ on: "broadcast:question", action: "respond" }],
  budget: { perRoom: { dailyUsd: 1 } },
});

const provider = createMemoryRealtimeProvider();
const runtime = new CopilotRuntime({ provider, agent: Agent, copilots: [helper] });

// Alice watches the room. Every call ends with the copilot setting typing back to false, whether it
// replied, failed with agent-error, or produced an empty reply (which sends no message at all).
// A budget refusal sends budget-exceeded and never sets typing.
const typing: boolean[] = [];
let reply: { event: string; payload: Record<string, unknown> } | undefined;
const done = new Promise<void>((resolve) => {
  provider.subscribeRoom("release", (frame) => {
    if (frame.connectionId !== "copilot:helper") return;
    if (frame.type === "presence-changed" && typeof frame.presence.typing === "boolean") {
      typing.push(frame.presence.typing);
      if (frame.presence.typing === false && typing.includes(true)) resolve();
    }
    if (frame.type === "broadcast" && ["message", "agent-error", "budget-exceeded"].includes(frame.event)) {
      reply = { event: frame.event, payload: frame.payload as Record<string, unknown> };
      if (frame.event === "budget-exceeded") resolve();
    }
  });
});
await provider.joinRoom("release", { connectionId: "alice" }, { name: "Alice" });
await runtime.activate("helper");

await provider.broadcast("release", "alice", "question", { text: "Name one primary color." });
await done;

console.log("reply event:", reply?.event ?? "none (the model returned an empty reply)");
if (reply === undefined) {
  // Nothing to show: the runtime publishes no message for an empty reply.
} else if (reply.event === "message") {
  console.log("role:", reply.payload.role, "| triggeredBy:", reply.payload.triggeredBy, "| copilotId:", reply.payload.copilotId);
  console.log("reply is non-empty text:", typeof reply.payload.text === "string" && reply.payload.text.length > 0);
} else {
  console.log("error:", reply.payload.message);
}
console.log("typing went true, then false:", typing.includes(true) && typing.at(-1) === false);
const usage = runtime.getUsage("helper");
console.log("charged against the daily budget:", (usage?.dailyUsedUsd ?? 0) > 0, "| still in flight:", usage?.inFlightUsd);

await runtime.deactivate("helper");
