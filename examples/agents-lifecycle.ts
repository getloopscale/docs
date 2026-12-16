import { Agent } from "loopzero-sdk";
import { UnknownAgentError } from "loopzero-sdk/errors";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const model = await startScriptedModelServer({
  steps: [{ text: "Nice to meet you, Ada." }, { text: "Your name is Ada." }],
});
// A new transcript folder for each run of this program, so every run starts from empty storage.
const local = { sessionDir: mkdtempSync(join(tmpdir(), "lifecycle-sessions-")) };
const options = { apiKey: "test", model: model.model, name: "concierge", local };

// getOrCreate: the first call creates the agent, the second returns the same live handle.
const first = await Agent.getOrCreate("customer-42", options);
const again = await Agent.getOrCreate("customer-42", options);
console.log("same handle:", first === again);
await (await first.send("Hi, I am Ada.")).wait();

// dispose() releases the handle. The agent and its conversation stay on disk.
await first.dispose();
const listed = await Agent.list({ runtime: "local" });
console.log("registered:", listed.items.map((info) => `${info.agentId} (${info.name}, ${info.status})`).join(", "));
console.log("transcript:", (await Agent.transcript("customer-42")).map((m) => `${m.role}: ${m.text}`).join(" | "));

// resume() builds a new handle with the stored history and model.
const resumed = await Agent.resume("customer-42", { apiKey: "test", local });
console.log("resumed is a new handle:", resumed !== first);
const reply = await (await resumed.send("What is my name?")).wait();
console.log("reply:", reply.result);
console.log("history the model got:", model.requests.at(-1)?.messages.map((m) => m.role).join(", "));

const runs = await Agent.listRuns("customer-42");
console.log("runs:", runs.items.map((run) => `${run.status}: ${run.result}`).join(" | "));
await resumed.dispose();

// delete() removes the agent from the registry. Resuming it afterwards fails.
await Agent.delete("customer-42");
try {
  await Agent.resume("customer-42", { apiKey: "test" });
} catch (error) {
  if (error instanceof UnknownAgentError) console.log("after delete:", error.code);
}

// delete() leaves the transcript. A new agent with the same ID and sessionDir picks it up again.
const recreated = await Agent.create({ agentId: "customer-42", ...options });
console.log("recreated after delete, stored messages:", (await Agent.transcript("customer-42")).length);
await recreated.dispose();
await Agent.delete("customer-42");

model.assertConsumed();
await model.close();
