import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import {
  BasePlatformAdapter,
  GatewayRunner,
  SessionRouter,
  type BaseMessageEvent,
  type MessageEvent,
  type OutboundMessage,
  type SendResult,
} from "loopzero-gateway";
import { AgentTurnError, createAgentHandler } from "loopzero-gateway-agent";

declare module "loopzero-gateway" {
  interface PlatformEventRegistry {
    local: BaseMessageEvent & { readonly platform: "local" };
  }
}

/** An adapter that records what the bot sends, so a test can assert on it. */
class RecordingChat extends BasePlatformAdapter {
  readonly platform = "local" as const;
  readonly sent: string[] = [];
  private onSend: (() => void) | undefined;
  async connect() { return true; }
  async disconnect() {}
  onInbound(handler: (event: MessageEvent) => Promise<void>) { return this.subscribe(handler); }
  deliver(event: MessageEvent) { return this.deliverInbound(event); }
  async sendMessage(out: OutboundMessage): Promise<SendResult> {
    this.sent.push(out.text);
    this.onSend?.();
    return { ok: true, messageId: String(this.sent.length) };
  }
  /** Delivers `event` and waits for the next message the bot sends. */
  async send(event: MessageEvent) {
    const sent = new Promise<void>((resolve) => { this.onSend = resolve; });
    console.log(`deliver "${event.text}":`, await this.deliver(event));
    await sent;
  }
}

const message = (text: string): MessageEvent => ({
  id: `m-${text.length}`, platform: "local", sender: { id: "ada" },
  channel: { id: "dm-ada", type: "dm" }, text, receivedAt: Date.now(),
});

// Agent.getOrCreate saves agents in a state folder named after the working folder. A fresh folder keeps
// one run from resuming the agents (and the model address) of the last one.
process.chdir(mkdtempSync(join(tmpdir(), "gateway-test-")));

// Scripted model: the test checks the gateway's wiring, so the model's answers are fixed.
// Two model calls: the answer to "Hi!", then a 400 for "And now?" that the SDK does not retry.
// The hook blocks "BUY NOW cheap watches" before any model call.
const model = await startScriptedModelServer({
  steps: [{ text: "Hello from the script." }, { error: { status: 400, body: { error: "bad request" } } }],
});

const chat = new RecordingChat();
const router = new SessionRouter();
const errors: string[] = [];

const runner = new GatewayRunner({
  adapters: [chat],
  hooks: [
    {
      name: "no-spam",
      pre_inbound: ({ event }) =>
        event.text.includes("BUY NOW") ? { block: true, message: "Blocked." } : undefined,
    },
    {
      name: "collect-errors",
      on_error: ({ error }) => {
        errors.push(error instanceof AgentTurnError ? `AgentTurnError ${error.code}` : error.name);
      },
    },
  ],
  handler: createAgentHandler({
    agentFor: async (event) => {
      const agent = await Agent.getOrCreate(router.resolveAgentId(event), {
        apiKey: "test",
        model: model.model,
      });
      return { agent, release: () => {} };
    },
    renderings: { local: { format: "plain", translate: (text) => text } },
  }),
});

await runner.start();
await chat.send(message("Hi!"));
await chat.send(message("BUY NOW cheap watches"));
await chat.send(message("And now?"));
await runner.stop(); // waits for the handlers still running, then disconnects

console.log("sent:");
for (const text of chat.sent) console.log(`  ${text}`);
console.log("on_error:", errors.join(", "));
model.assertConsumed();
console.log("every scripted step was used");
await model.close();
