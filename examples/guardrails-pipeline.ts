import { Agent, Security, TokenLimiter, UnicodeNormalizer, type Processor } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A local stand-in for the model: it answers the first send with a reply that leaks a key.
const model = await startScriptedModelServer({
  steps: [{ text: "Order 1042 ships today. Ask ana@example.com. Debug key: sk-proj-abcdefghijklmnopqrstuvwxyz123456" }],
});

// Block a request to show, reset or change a password, passcode or PIN.
// A keyword rule only sees words: "I forgot my password" passes, and so does any wording it does not list.
// abort() ends the run before the model is called.
const askForCredential = /\b(what is|what's|show|tell me|send|reset|change)\b.*\b(password|passcode|pin)\b/i;
const noPasswords: Processor = {
  id: "no-passwords",
  processInput: (ctx) => {
    if (askForCredential.test(ctx.message)) ctx.abort("asks for a password");
  },
  onViolation: (v) => console.log(`  onViolation     ${v.processorId}: ${v.message}`),
};

// Mask credentials and email addresses in the final reply.
const redactReply: Processor = {
  id: "redact-reply",
  processOutput: (ctx) => Security.redact(ctx.text).replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]"),
};

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  inputProcessors: [
    UnicodeNormalizer.create({ stripControlChars: true, collapseWhitespace: true }),
    TokenLimiter.create({ limit: 500, strategy: "block" }),
    noPasswords,
  ],
  outputProcessors: [redactReply],
});

console.log("1. A normal message");
const first = await (await agent.send("  Where is   my order 1042?\u0007  ")).wait();
// Test server only: model.requests shows what the model received.
console.log(`  model received  ${JSON.stringify(model.requests[0]?.messages.at(-1)?.content)}`);
console.log(`  status          ${first.status}`);
console.log(`  reply           ${first.result}`);

console.log("2. A message the policy blocks");
const second = await (
  await agent.send("Reset my password to hunter2", {
    onRunEvent: (event) => {
      if (event.type === "tripwire") console.log(`  run event       tripwire from ${event.processorId}`);
    },
  })
).wait();
console.log(`  status          ${second.status}`);
console.log(`  tripwire        ${JSON.stringify(second.tripwire)}`);
// Test server only.
console.log(`  model calls     ${model.requests.length}`);

// With a real model, keep only agent.dispose().
model.assertConsumed();
await agent.dispose();
await model.close();
