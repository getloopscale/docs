import { Agent, Plugin, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

const order: string[] = [];
const seen = (name: string) => () => void order.push(name);

// One plugin on every hook point. Three of them change what the model or the caller gets.
const tracer = Plugin.create({
  kind: "general",
  name: "tracer",
  version: "1.0.0",
  register(ctx) {
    ctx.on("pre_user_send", () => {
      order.push("pre_user_send");
      return { recalledContext: "The user prefers 24-hour times." };
    });
    ctx.on("on_session_start", () => {
      order.push("on_session_start");
      ctx.injectMessage("Today is a public holiday.", "system");
    });
    ctx.on("pre_llm_call", seen("pre_llm_call"));
    ctx.on("post_llm_call", seen("post_llm_call"));
    ctx.on("pre_tool_call", seen("pre_tool_call"));
    ctx.on("post_tool_call", seen("post_tool_call"));
    ctx.on("transform_tool_result", seen("transform_tool_result"));
    ctx.on("transform_llm_output", (text) => {
      order.push("transform_llm_output");
      return `${String(text)} (checked)`;
    });
    ctx.on("on_session_end", seen("on_session_end"));
    ctx.on("post_assistant_reply", (reply) => void order.push(`post_assistant_reply usedTools=${reply.usedTools}`));
  },
});

const clock = Tool.create({
  name: "get_time",
  description: "Current time in a city.",
  inputSchema: z.object({ city: z.string() }),
  handler: ({ city }) => `18:00 in ${city}`,
});

const model = await startScriptedModelServer({
  steps: [{ toolCalls: [{ name: "get_time", input: { city: "Oslo" } }] }, { text: "It is 18:00 in Oslo." }],
});
const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  tools: [clock],
  plugins: [tracer],
  onToolStart: seen("  onToolStart"),
  onToolEnd: seen("  onToolEnd"),
});

const result = await (await agent.send("What time is it in Oslo?")).wait();
await new Promise((resolve) => setTimeout(resolve, 50)); // post_assistant_reply is not awaited by wait()

console.log(order.map((name, i) => `${String(i + 1).padStart(2)}. ${name}`).join("\n"));
console.log("\nreply:", result.result);
console.log("\nFirst request to the model:");
for (const message of model.requests[0]?.messages ?? []) {
  console.log(`[${message.role}] ${String(message.content)}`);
}

model.assertConsumed();
await agent.dispose();
await model.close();
