import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { Agent } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// This file is two programs. Started with the argument "serve", it is a small MCP server that
// speaks JSON-RPC on stdin and stdout. Started without it, it is the app: an agent that spawns
// the server and calls its tool.
if (process.argv[2] === "serve") {
  const orders: Record<string, string> = { "A-17": "shipped on 2 May", "B-02": "waiting for stock" };
  const reply = (id: unknown, answer: object) =>
    process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, ...answer })}\n`);

  for await (const line of createInterface({ input: process.stdin })) {
    const { id, method, params } = JSON.parse(line);
    if (id === undefined) continue; // a notification: nothing to answer
    if (method === "initialize") {
      reply(id, {
        result: {
          protocolVersion: "2025-06-18",
          capabilities: { tools: {} },
          serverInfo: { name: "orders", version: "1.0.0" },
        },
      });
    } else if (method === "tools/list") {
      reply(id, {
        result: {
          tools: [
            {
              name: "order_status",
              description: "Look up the status of an order by its id.",
              inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
            },
          ],
        },
      });
    } else if (method === "tools/call") {
      const status = orders[params.arguments.id] ?? "no such order";
      reply(id, { result: { content: [{ type: "text", text: status }] } });
    } else {
      reply(id, { error: { code: -32601, message: `Method not found: ${method}` } });
    }
  }
} else {
  // Scripted model: this example runs offline, so a local stand-in plays the model. It calls the
  // MCP tool once, then answers, and records what the SDK sent so the example can print it.
  const model = await startScriptedModelServer({
    steps: [
      { toolCalls: [{ name: "mcp_orders_order_status", input: { id: "A-17" } }] },
      { text: "Order A-17 shipped on 2 May." },
    ],
  });

  const agent = await Agent.create({
    apiKey: "test",
    model: model.model,
    mcpServers: {
      // Run this same file again, with "serve".
      orders: {
        command: process.execPath,
        args: [...process.execArgv, fileURLToPath(import.meta.url), "serve"],
      },
    },
  });

  const run = await agent.send("Where is order A-17?", {
    onRunEvent: (event) => {
      if (event.type === "mcp_server_ready") console.log(`server ${event.serverName} ready, tools: ${event.tools.join(", ")}`);
      if (event.type === "mcp_server_failed") console.log(`server ${event.serverName} failed: ${event.message}`);
    },
  });
  const result = await run.wait();

  const offered = (model.requests[0]?.tools ?? []) as { function: { name: string; description: string } }[];
  for (const tool of offered) console.log(`the model saw: ${tool.function.name} (${tool.function.description})`);
  const toolMessage = model.requests[1]?.messages.find((message) => message.role === "tool");
  console.log(`the tool answered: ${String(toolMessage?.content)}`);
  console.log(`status: ${result.status}`);
  console.log(`reply: ${result.result}`);

  model.assertConsumed();
  await agent.dispose();
  await model.close();
}
