// Needs: a key for the model: set LOOPZERO_API_KEY, or pass apiKey to Agent.create()
import { Agent } from "loopzero-sdk";
import { AgentMailbox, MessageBus } from "loopzero-sdk/a2a";

// A real agent behind a mailbox: each "summarize" message becomes one run.
const summarizer = await Agent.create({
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "Summarize the text you get in one sentence.",
});

const bus = new MessageBus();
const inbox = new AgentMailbox("summarizer", bus);
inbox.onMessage(async (msg) => {
  if (msg.type !== "summarize" || typeof msg.payload !== "string") return undefined;
  // Passing the message's origin records on the run which peer started it.
  const run = await summarizer.send(msg.payload, { origin: msg.origin });
  const result = await run.wait();
  console.log("run status:", result.status);
  console.log("started by:", JSON.stringify(result.origin));
  return result.result;
});

const editor = new AgentMailbox("editor", bus);
// A model run can take longer than the 30 second default, so raise timeoutMs.
const summary = await editor.request(
  "summarizer",
  { type: "summarize", payload: "The meeting moved to Thursday. Bring the Q3 numbers." },
  { timeoutMs: 120_000 },
);

// These lines test the model's reply, and nothing in the SDK guarantees either one:
// a finished run can have an empty result, and the model may leave out "Thursday".
console.log("reply is text:", typeof summary === "string" && summary.length > 0);
console.log("reply mentions Thursday:", /thursday/i.test(String(summary)));

inbox.dispose();
editor.dispose();
await summarizer.dispose();
