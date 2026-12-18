import assert from "node:assert/strict";
import { Agent, Security, TokenLimiter, UnicodeNormalizer, type Processor } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// Scripted model: a test needs a reply that leaks a key on every run, and the list of requests
// the model received, so it can assert that redaction and blocking worked.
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

// Mask credentials and email addresses in the text the model writes.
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
const firstRun = await agent.send("  Where is   my order 1042?\u0007  ");
const first = await firstRun.wait();
const conversation = JSON.stringify(await firstRun.conversation());
// Test server only: model.requests shows what the model received.
console.log(`  model received  ${JSON.stringify(model.requests[0]?.messages.at(-1)?.content)}`);
console.log(`  status          ${first.status}`);
console.log(`  reply           ${first.result}`);
console.log(`  key in conversation  ${conversation.includes("sk-proj-")}`);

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

// The assertions a test suite would make.
assert.equal(model.requests[0]?.messages.at(-1)?.content, "Where is my order 1042?");
assert.ok(!first.result?.includes("sk-proj-abcdefghijklmnopqrstuvwxyz123456"));
assert.ok(!conversation.includes("sk-proj-abcdefghijklmnopqrstuvwxyz123456"));
assert.equal(second.tripwire?.processorId, "no-passwords");
model.assertConsumed();
console.log("all assertions passed");
await agent.dispose();
await model.close();
