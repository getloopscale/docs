// Needs: an OpenRouter API key in OPENROUTER_API_KEY
import { mkdtempSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";
import { connectMcpServer } from "loopzero-sdk/mcp";
import { getTokens, setTokens } from "loopzero-sdk/mcp-auth";

// Tokens are stored under the server's name: in the OS keychain when the optional keytar package
// is installed, else in $LOOPZERO_HOME/mcp-tokens.json. A name of its own keeps this demo away from
// real servers, and the temporary LOOPZERO_HOME keeps the file out of ~/.loopzero.
const NAME = "oauth-demo-calendar";
process.env.LOOPZERO_HOME = mkdtempSync(join(tmpdir(), "loopzero-home-"));
// Replace a token a previous run left in the keychain with an expired one that cannot be refreshed,
// so the sign-in runs every time.
await setTokens(NAME, { accessToken: "expired", obtainedAt: 0, expiresAt: 0 });

// One local server plays three parts: an MCP server that wants a bearer token, the metadata that
// says where to get one, and an authorization server that signs the user in at once.
const ACCESS_TOKEN = "demo-access-token";
const log = (line: string) => console.log(`  server: ${line}`);

async function handle(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? "/", origin);
  const json = (status: number, body: unknown, headers: Record<string, string> = {}) => {
    res.writeHead(status, { "content-type": "application/json", ...headers });
    res.end(JSON.stringify(body));
  };

  if (url.pathname === "/.well-known/oauth-protected-resource") {
    log("protected resource metadata requested");
    return json(200, { resource: `${origin}/mcp`, authorization_servers: [origin] });
  }
  if (url.pathname === "/.well-known/oauth-authorization-server") {
    log("authorization server metadata requested");
    return json(200, { authorization_endpoint: `${origin}/authorize`, token_endpoint: `${origin}/token` });
  }
  if (url.pathname === "/authorize") {
    const p = url.searchParams;
    log(`sign-in page opened: client_id=${p.get("client_id")} scope=${p.get("scope")} code_challenge_method=${p.get("code_challenge_method")}`);
    const back = new URL(p.get("redirect_uri") ?? "");
    back.searchParams.set("code", "one-time-code");
    back.searchParams.set("state", p.get("state") ?? "");
    res.writeHead(302, { location: back.href });
    return res.end();
  }

  let body = "";
  for await (const chunk of req) body += chunk;

  if (url.pathname === "/token") {
    const form = new URLSearchParams(body);
    log(`token request: grant_type=${form.get("grant_type")} has code_verifier=${form.has("code_verifier")} has client_secret=${form.has("client_secret")}`);
    return json(200, { access_token: ACCESS_TOKEN, refresh_token: "demo-refresh-token", expires_in: 3600 });
  }

  // The MCP endpoint.
  if (req.headers.authorization !== `Bearer ${ACCESS_TOKEN}`) {
    log("MCP request without a valid token: 401");
    return json(401, { error: "unauthorized" }, {
      "www-authenticate": `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource"`,
    });
  }
  const message = JSON.parse(body);
  if (message.id === undefined) return void res.writeHead(202).end();
  const result =
    message.method === "initialize"
      ? { protocolVersion: "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "calendar", version: "1.0.0" } }
      : message.method === "tools/list"
        ? { tools: [{ name: "next_meeting", description: "The next meeting.", inputSchema: { type: "object" } }] }
        : message.method === "tools/call"
          ? { content: [{ type: "text", text: "Design review, 14:00" }] }
          : undefined;
  if (result === undefined) return json(200, { jsonrpc: "2.0", id: message.id, error: { code: -32601, message: "Method not found" } });
  return json(200, { jsonrpc: "2.0", id: message.id, result });
}

const server = createServer((req, res) => void handle(req, res));
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

console.log("first connection:");
const calendar = await connectMcpServer(NAME, {
  url: `${origin}/mcp`,
  auth: {
    CLIENT_ID: "my-app",
    scopes: ["calendar.read"],
    oauth: {
      redirectMode: "localhost",
      // A real app opens this URL in the user's browser. Here a fetch plays the user, and the
      // authorization server signs them in without asking.
      onAuthorizationUrl: async (signInUrl) => {
        console.log("  app: opening the sign-in URL");
        await fetch(signInUrl);
      },
    },
  },
});
const answer = await calendar.callTool("next_meeting", {});
console.log(`  tool answered: ${answer.content.map((part) => (part.type === "text" ? part.text : part.type)).join("")}`);
await calendar.close();

const stored = await getTokens(NAME);
console.log(`stored for ${NAME}: access token ${stored?.accessToken}, refresh token ${stored?.refreshToken}`);

console.log("second connection:");
const again = await connectMcpServer(NAME, {
  url: `${origin}/mcp`,
  auth: {
    CLIENT_ID: "my-app",
    oauth: {
      redirectMode: "localhost",
      onAuthorizationUrl: () => {
        throw new Error("not called: the stored token is still valid");
      },
    },
  },
});
console.log(`  tools: ${(await again.listTools()).map((tool) => tool.name).join(", ")}`);
await again.close();

// An agent takes the same auth in mcpServers and uses the stored token too. A real model decides
// to call the tool.
console.log("agent:");
const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  mcpServers: {
    [NAME]: {
      url: `${origin}/mcp`,
      auth: {
        CLIENT_ID: "my-app",
        oauth: {
          redirectMode: "localhost",
          onAuthorizationUrl: () => {
            throw new Error("not called: the stored token is still valid");
          },
        },
      },
    },
  },
  onToolEnd: (event) => console.log(`  agent called ${event.toolName}: ${String(event.result)}`),
});
const run = await (await agent.send("When is my next meeting? Use your tools.")).wait();
console.log(`  status: ${run.status}`);
console.log(`  reply mentions 14:00: ${(run.result ?? "").includes("14:00")}`);
await agent.dispose();
server.close();
