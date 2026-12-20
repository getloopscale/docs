import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";

// No model is called: onBeforeCreate and onBeforeSend run before any request leaves the process.
// The model id names a local Ollama model, which needs no key; it is never contacted.
// Keep the SDK's registry and session files in a fresh temporary directory, so the agentId below
// is free on every run and nothing is written under your home folder.
process.env.LOOPZERO_STATE_DIR = mkdtempSync(join(tmpdir(), "hooks-tool-callbacks-state-"));
const cwd = mkdtempSync(join(tmpdir(), "hooks-tool-callbacks-"));
const blocked = new Set(["user-42"]);
const sendsLeft = new Map<string, number>([["ticket-7", 0]]);

const onBeforeCreate = ({ conversationId, userId }: { conversationId: string; userId?: string }) => {
  console.log(`onBeforeCreate conversationId=${conversationId} userId=${userId}`);
  if (userId !== undefined && blocked.has(userId)) throw new Error(`${userId} may not start a conversation.`);
};

// 1. A create that onBeforeCreate refuses.
try {
  await Agent.create({
    model: { id: "ollama/llama3.2" },
    local: { cwd },
    metadata: { userId: "user-42" },
    onBeforeCreate,
  });
} catch (error) {
  console.log("create refused:", (error as Error).message);
}

// 2. A create it allows, then a send that onBeforeSend refuses before any model call.
const agent = await Agent.create({
  agentId: "ticket-7",
  model: { id: "ollama/llama3.2" },
  local: { cwd },
  metadata: { userId: "user-7" },
  onBeforeCreate,
  onBeforeSend: ({ conversationId, previousMessageCount }) => {
    console.log(`onBeforeSend conversationId=${conversationId} previousMessageCount=${previousMessageCount}`);
    const left = sendsLeft.get(conversationId) ?? 0;
    if (left <= 0) throw new Error("Daily message quota reached.");
    sendsLeft.set(conversationId, left - 1);
  },
});
console.log("create allowed");
try {
  await agent.send("Where is my order?");
} catch (error) {
  console.log("send refused:", (error as Error).message);
}
await agent.dispose();
