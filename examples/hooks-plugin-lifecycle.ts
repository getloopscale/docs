import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, Plugin, type PluginContext } from "loopzero-sdk";

// Keep the SDK's registry and session files in a fresh temporary directory.
process.env.LOOPZERO_STATE_DIR = mkdtempSync(join(tmpdir(), "hooks-plugin-lifecycle-state-"));

// No model is called: this shows when register runs, which needs no send.
// The model id names a local Ollama model, which needs no key; Agent.create does not contact it.
const contexts: PluginContext[] = [];
let handlers = 0; // closure state: one counter for every agent that uses the plugin

const tracer = Plugin.create({
  kind: "general",
  name: "tracer",
  version: "1.0.0",
  register(ctx) {
    contexts.push(ctx);
    const off = ctx.on("post_tool_call", (call) => console.log("tool ran:", call.name));
    handlers++;
    console.log(`register #${contexts.length}: ctx.on returned a ${typeof off} disposer`);
  },
});

console.log("before Agent.create, register calls:", contexts.length);
const first = await Agent.create({ model: { id: "ollama/llama3.2" }, plugins: [tracer] });
const second = await Agent.create({ model: { id: "ollama/llama3.2" }, plugins: [tracer] });

console.log("after two agents, register calls:", contexts.length);
console.log("each agent got its own context:", contexts[0] !== contexts[1]);
console.log("handlers counted in the shared closure:", handlers);

await first.dispose();
await second.dispose();
