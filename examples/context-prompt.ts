import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A project with a LOOPZERO.md that imports a second file, and a path-scoped rule.
const cwd = await mkdtemp(join(tmpdir(), "loopzero-context-test-"));
await mkdir(join(cwd, ".loopzero", "rules"), { recursive: true });
await mkdir(join(cwd, "docs"), { recursive: true });
await writeFile(join(cwd, "LOOPZERO.md"), "Deploy with `make ship`.\n@docs/style.md");
await writeFile(join(cwd, "docs", "style.md"), "Name branches <team>/<topic>.");
await writeFile(
  join(cwd, ".loopzero", "rules", "api.md"),
  "---\nglobs: [\"src/api/**\"]\n---\nValidate every request body.",
);

// Scripted model: the test prints the system prompt the SDK sends and checks its parts; the scripted server records each request and replies without a key (a globalThis.fetch stub would work too).
const model = await startScriptedModelServer({ steps: [{ text: "ok" }, { text: "ok" }] });
const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  systemPrompt: "You are the release assistant.",
  local: { cwd, settingSources: ["project"] },
  context: {},
});

await (await agent.send("Ship it.")).wait();
await (await agent.send("Add an endpoint.", { contextPaths: ["src/api/orders.ts"] })).wait();

const systemPrompt = (i: number) =>
  String(model.requests[i]?.messages.find((m) => m.role === "system")?.content);

console.log("--- system prompt, plain send ---");
console.log(systemPrompt(0));
console.log("--- system prompt, contextPaths: [src/api/orders.ts] ---");
console.log(systemPrompt(1));

// Assertions a test would make.
const second = systemPrompt(1);
console.log("--- checks ---");
console.log("rule only in scoped send:", !systemPrompt(0).includes("Validate") && second.includes("Validate"));
console.log("import inlined and escaped:", second.includes("&lt;team&gt;/&lt;topic&gt;"));
console.log("context before your prompt:", second.indexOf("<context>") < second.indexOf("You are the release"));

model.assertConsumed();
await agent.dispose();
await model.close();
