// Needs: an OpenRouter API key in OPENROUTER_API_KEY
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { Agent, Tool } from "loopzero-sdk";
import { connectMcpServer } from "loopzero-sdk/mcp";
import { handleMcpToolsHttp } from "loopzero/server/agent";
import { z } from "zod";

// Two ordinary LoopZero tools.
const tools = [
  Tool.create({
    name: "convert_temperature",
    description: "Convert a temperature from Celsius to Fahrenheit.",
    inputSchema: z.object({ celsius: z.number() }),
    handler: async ({ celsius }) => `${(celsius * 9) / 5 + 32} °F`,
  }),
  Tool.create({
    name: "divide",
    description: "Divide a by b.",
    inputSchema: z.object({ a: z.number(), b: z.number() }),
    handler: async ({ a, b }) => {
      if (b === 0) throw new Error("Cannot divide by zero.");
      return String(a / b);
    },
  }),
];

// Serve them as an MCP server at /mcp. handleMcpToolsHttp takes a web Request and returns a
// web Response, so any server that speaks those works; node:http needs a small bridge.
const server = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  const request = new Request(`http://localhost${req.url}`, {
    method: req.method,
    headers: req.headers as Record<string, string>,
    body: req.method === "POST" ? body : undefined,
  });
  const response = await handleMcpToolsHttp(tools, "units", request, { serverInfo: { version: "1.4.0" } });
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(await response.text());
});
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/mcp`;

// Any MCP client can now use the tools. Here it is LoopZero's own, first called from code.
const units = await connectMcpServer("units", { url });
console.log(`connected to ${units.serverInfo?.name} ${units.serverInfo?.version}, protocol ${units.protocolVersion}`);
for (const tool of await units.listTools()) {
  console.log(`- ${tool.name}: ${tool.description} input ${JSON.stringify(tool.inputSchema.properties)}`);
}

const text = (result: { content: { type: string; text?: string }[]; isError?: boolean }) =>
  `${result.isError ? "error" : "ok"}: ${result.content.map((part) => part.text).join("")}`;
console.log(text(await units.callTool("convert_temperature", { celsius: 21 })));
console.log(text(await units.callTool("divide", { a: 1, b: 0 })));
console.log(text(await units.callTool("square_root", { x: 2 })));
await units.close();

// An older client that opens with initialize gets the revision it asked for.
const older = await connectMcpServer("units", { url, protocolVersion: "2025-03-26" });
console.log(`older client: protocol ${older.protocolVersion}`);
await older.close();

// Then an agent: the same URL in mcpServers, and a real model decides to call the tool.
const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  mcpServers: { units: { url } },
  onToolEnd: (event) => console.log(`agent called ${event.toolName}: ${String(event.result)}`),
});
const run = await (await agent.send("What is 21 degrees Celsius in Fahrenheit? Use your tools.")).wait();
console.log(`agent status: ${run.status}`);
console.log(`reply mentions 69.8: ${(run.result ?? "").includes("69.8")}`);
await agent.dispose();

server.close();
