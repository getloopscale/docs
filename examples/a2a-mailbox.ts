import { A2APeerNotRegisteredError, A2ARequestTimeoutError, AgentMailbox, MessageBus } from "loopzero-sdk/a2a";

const bus = new MessageBus();

// No model here: the bus moves messages, it never calls one. The worker counts words and logs notes.
// Install the handler right after construction.
const worker = new AgentMailbox("worker", bus);
worker.onMessage((msg) => {
  if (msg.type === "note") {
    console.log(`worker got a note from ${msg.from}:`, msg.payload);
    return;
  }
  if (msg.type === "count-words") return String(msg.payload).split(/\s+/).filter(Boolean).length;
  if (msg.type === "slow") return new Promise(() => {}); // never answers
});

const supervisor = new AgentMailbox("supervisor", bus);

// Fire-and-forget: resolves once the message is handed to the worker's handler.
await supervisor.send("worker", { type: "note", payload: "starting" });

// Request/response: resolves with what the handler returned.
const count = await supervisor.request("worker", { type: "count-words", payload: "ship order A-1001 today" });
console.log("reply:", count);

// The bus stamps from, to, timestamp and origin on every message.
bus.register("echo", (msg) => ({ from: msg.from, to: msg.to, origin: msg.origin }));
console.log("stamped:", await supervisor.request("echo", { type: "ping", payload: null }));

// A peer that does not answer in time.
try {
  await supervisor.request("worker", { type: "slow", payload: null }, { timeoutMs: 100 });
} catch (err) {
  if (err instanceof A2ARequestTimeoutError) console.log("timeout:", err.code, err.to, err.timeoutMs, err.isRetryable);
}

// A peer that is not on the bus.
try {
  await supervisor.send("auditor", { type: "note", payload: "hello?" });
} catch (err) {
  if (err instanceof A2APeerNotRegisteredError) console.log("not registered:", err.code, err.message);
}

console.log("agents:", bus.listAgents());
worker.dispose();
supervisor.dispose();
console.log("after dispose:", bus.listAgents());
