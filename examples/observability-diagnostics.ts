import { Agent, diag, diagFailure, setDiagnosticsSink } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// With no sink, diag() is dropped and diagFailure() goes to stderr.
diag("[my-app] nobody sees this\n");

// Install a sink: every SDK diagnostic now comes here, and nothing goes to stderr.
const lines: string[] = [];
setDiagnosticsSink((message) => lines.push(message.trimEnd()));

// Scripted model: the example is about where diagnostics go, which does not depend on the reply, so it runs offline.
const model = await startScriptedModelServer({ steps: [{ text: "Hello." }] });
const agent = await Agent.create({ apiKey: "test", model: model.model });
const result = await (await agent.send("Say hello in one word.")).wait();
await agent.dispose();
await model.close();

diagFailure("[my-app] the nightly export failed\n"); // to the sink as well, since one is installed

setDiagnosticsSink(undefined); // back to the default

console.log("run status:", result.status);
console.log(`${lines.length} diagnostics:`);
for (const line of lines) console.log("  " + line);
