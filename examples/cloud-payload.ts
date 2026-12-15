import { Agent } from "loopzero-sdk";

const agent = await Agent.create({
  apiKey: process.env.LOOPZERO_API_KEY ?? "loopzero_test_cloud",
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You are a release bot.",
  cloud: {
    env: { type: "cloud" },
    autoCreatePR: true,
    repos: [{ url: "https://github.com/acme/widget", startingRef: "main" }],
  },
});

const payload = (agent as unknown as { cloudPayload: any }).cloudPayload;

console.log("agentId prefix:", agent.agentId.slice(0, 3));   // bc- for cloud, agent- for local
console.log("schemaVersion: ", payload.schemaVersion);
console.log("autoCreatePR:  ", payload.cloud.autoCreatePR);
console.log("repo:          ", payload.cloud.repos[0].url);
console.log("model:         ", payload.model.id);

await agent.dispose?.();
