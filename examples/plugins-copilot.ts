import { CopilotRuntime, defineCopilot, type CopilotAgentLike } from "loopzero-plugin-copilot";
import { createMemoryRealtimeProvider, defineRoom } from "loopzero-plugin-realtime";
import { z } from "zod";

// An agent that calls no model: it answers with a fixed object and reports what it was asked.
// In an app you pass the SDK's Agent class here, which calls the model the copilot names.
const fakeAgent = {
  async *streamObject(opts: { schema: z.ZodObject; prompt: string }) {
    console.log(`  agent called for an object with: ${Object.keys(opts.schema.shape).join(", ")}`);
    // The user's text reaches the model fenced as untrusted data. Print the last fenced part.
    const fenced = opts.prompt.split("<<<UNTRUSTED_USER_INPUT>>>\n").at(-1)?.split("\n<<<END_UNTRUSTED_USER_INPUT>>>")[0];
    console.log(`  fenced user text: ${JSON.stringify(fenced)}`);
    yield { type: "partial", partial: { text: "Ship" }, attempt: 1 };
    const object = "args" in opts.schema.shape ? { args: { title: "Release notes" } } : { text: "Ship it on Friday." };
    yield { type: "complete", object, usage: { costUsd: 0.004 } };
  },
};
const agent = fakeAgent as unknown as CopilotAgentLike;

// Any JSON object is a valid broadcast in this room: questions, tool registrations, tool results.
const room = defineRoom({ id: "doc-42", presence: z.object({ name: z.string().optional() }), broadcast: z.record(z.string(), z.json()) });

const helper = defineCopilot({
  id: "helper",
  room,
  agent: { name: "Helper", model: "openai/gpt-4o-mini", systemPrompt: "Be brief." },
  identity: { name: "Helper", color: "#c4e34f" },
  triggers: [
    { on: "broadcast:question", action: "respond" },
    { on: "broadcast:make-page", action: "execute-tool", toolName: "createPage" },
  ],
  budget: { perRoom: { dailyUsd: 0.01 } },
});

const provider = createMemoryRealtimeProvider();
const runtime = new CopilotRuntime({ provider, agent, copilots: [helper], estimatedCostPerInvocationUsd: 0.004 });

// A person in the room, watching every frame.
provider.subscribeRoom("doc-42", (frame) => {
  if (frame.type === "broadcast") console.log(`frame broadcast "${frame.event}" from ${frame.connectionId} ${JSON.stringify(frame.payload, (key, value) => (key === "callId" ? "<random uuid>" : value))}`);
  else if ("presence" in frame) console.log(`frame ${frame.type} from ${frame.connectionId} ${JSON.stringify(frame.presence)}`);
});
await provider.joinRoom("doc-42", { connectionId: "alice" }, { name: "Alice" });

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

console.log("1. activate: the copilot joins the room");
await runtime.activate("helper");

console.log("\n2. Alice asks a question");
await provider.broadcast("doc-42", "alice", "question", { text: "When do we ship?" });
await settle();
console.log("usage:", JSON.stringify(runtime.getUsage("helper")));

console.log("\n3. Alice triggers a tool she has not registered");
await provider.broadcast("doc-42", "alice", "make-page", { text: "Make a page for the release notes" });
await settle();

console.log("\n4. Alice registers the tool, then triggers it");
await provider.broadcast("doc-42", "alice", "register-tool", { name: "createPage", description: "Create a page. Args: title (string)." });
await provider.broadcast("doc-42", "alice", "make-page", { text: "Make a page for the release notes" });
await settle();
console.log("usage:", JSON.stringify(runtime.getUsage("helper")));

console.log("\n5. A third paid call would pass the $0.01 daily limit");
await provider.broadcast("doc-42", "alice", "question", { text: "And the one after?" });
await settle();

await runtime.deactivate("helper");
