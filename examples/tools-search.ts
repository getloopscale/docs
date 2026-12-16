import { Agent, Tool } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// Six tools. With tool search on, the model starts with only one of them.
const names = ["create_invoice", "refund_payment", "list_customers", "send_email", "get_weather", "translate_text"];
const tools = names.map((name) =>
  Tool.create({
    name,
    description: `${name.replace("_", " ")} for the current account.`,
    inputSchema: z.object({}),
    handler: () => `${name}: done`,
  }),
);

const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "tool_search", input: { query: "refund a payment" } }] },
    { toolCalls: [{ name: "refund_payment", input: {} }] },
    { text: "The payment is refunded." },
  ],
});

const agent = await Agent.create({
  apiKey: "test",
  model: model.model,
  tools,
  toolSearch: { mode: "always", alwaysLoaded: ["get_weather"], maxResults: 2 },
});
await (await agent.send("Refund the last payment.")).wait();

// Print, for each model request, which tools were declared and the newest tool result.
model.requests.forEach((request, i) => {
  const body = request.body as { tools?: Array<{ function: { name: string } }> };
  console.log(`request ${i + 1} declares: ${body.tools?.map((t) => t.function.name).join(", ")}`);
  const last = request.messages.at(-1);
  if (last?.role === "tool") console.log(`  last tool result: ${JSON.stringify(last.content)}`);
});

model.assertConsumed();
await agent.dispose();
await model.close();
