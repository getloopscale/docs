import { AgentMailbox, MessageBus } from "loopzero-sdk/a2a";

const bus = new MessageBus();

// Worker: replies to "translate" requests.
const worker = new AgentMailbox("worker", bus);
worker.onMessage((msg) => {
  if (msg.type === "translate") return `[fr] ${String(msg.payload)}`;
});

// Supervisor: fire-and-forget, then request a reply.
const supervisor = new AgentMailbox("supervisor", bus);
await supervisor.send("worker", { type: "note", payload: "starting" });
const reply = await supervisor.request("worker", { type: "translate", payload: "good morning" });

console.log("reply:", reply);

worker.dispose();
supervisor.dispose();
