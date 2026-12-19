// Scripted model: a loopzero_test_ key makes the SDK build and run the cloud agent in this process, with no service and no model call.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";

// Keep the agent registry in a fresh temporary directory instead of ~/.loopzero/projects/<encoded cwd>/.
const stateDir = mkdtempSync(join(tmpdir(), "cloud-"));
process.env.LOOPZERO_STATE_DIR = stateDir; // the agent registry goes to <stateDir>/agents/registry.json, not ~/.loopzero/projects/
process.chdir(stateDir); // a fresh directory has no old .loopzero/agents/registry.json for the SDK to fall back to
// Fixture mode needs no base URL. With LOOPZERO_API_BASE_URL set, even a loopzero_test_ key posts the agent to it.
delete process.env.LOOPZERO_API_BASE_URL;

const agent = await Agent.create({
  apiKey: "loopzero_test_cloud_payload",
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You are a release bot.",
  mcpServers: {
    docs: { url: "https://mcp.example.com/mcp", headers: { Authorization: "Bearer mcp-secret" } },
    github: { command: "npx", args: ["-y", "github-mcp"], env: { GITHUB_TOKEN: "gh-secret" } },
  },
  cloud: {
    env: { type: "pool", name: "linux-large" },
    repos: [{ url: "https://github.com/acme/widget", startingRef: "main" }],
    autoCreatePR: true,
    envVars: { NPM_TOKEN: "npm-secret" },
  },
});

// cloudPayload is public on the cloud agent class but not declared on SDKAgent, hence the cast.
const payload = (agent as unknown as { cloudPayload: Record<string, unknown> }).cloudPayload;
const json = JSON.stringify(payload);

console.log("agentId prefix:", agent.agentId.slice(0, 3));
console.log("payload keys:  ", Object.keys(payload).join(", "));
console.log("cloud:         ", JSON.stringify(payload.cloud));
console.log("mcpServers:    ", JSON.stringify(payload.mcpServers));
console.log("secrets inside:", ["mcp-secret", "gh-secret", "npm-secret", "linux-large"].filter((s) => json.includes(s)).length);

await agent.dispose();
