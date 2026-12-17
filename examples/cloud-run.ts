// Scripted model: a cloud agent runs only on the LoopScale service, which is not live yet; a loopzero_test_ key simulates the run locally.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";

// Work in a fresh temporary directory: Agent.create writes .loopzero/agents/registry.json under the current one.
process.chdir(mkdtempSync(join(tmpdir(), "cloud-")));
// Fixture mode needs no base URL. With LOOPZERO_API_BASE_URL set, even a loopzero_test_ key posts the agent to it.
delete process.env.LOOPZERO_API_BASE_URL;

const agent = await Agent.create({
  apiKey: "loopzero_test_cloud_run",
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You maintain this repository.",
  cloud: {
    repos: [{ url: "https://github.com/acme/widget", startingRef: "main" }],
    autoCreatePR: true,
  },
});
console.log("agent id starts with:", agent.agentId.slice(0, 3));

const run = await agent.send("Bump the version to 1.2.0 and update the changelog.");
for await (const event of run.stream()) {
  if (event.type === "status") console.log("status:", event.status);
  if (event.type === "assistant") console.log("assistant:", event.message.content.map((c) => ("text" in c ? c.text : "")).join(""));
}

const result = await run.wait();
console.log("result:", result.status, "|", result.result);
for (const branch of result.git?.branches ?? []) {
  console.log("branch:", branch.repoUrl, branch.branch, branch.prUrl);
}

const artifacts = await agent.listArtifacts();
console.log("artifacts:", artifacts.map((a) => `${a.path} (${a.sizeBytes} bytes)`).join(", "));
const file = await agent.downloadArtifact(artifacts[0].path);
console.log("content:", file.toString("utf8").trim());

await agent.dispose();
// A cloud send leaves a timer that keeps Node alive for up to 5 minutes after the run ends.
process.exit(0);
