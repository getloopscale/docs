// Needs: @agentclientprotocol/sdk@^0.22.1 installed beside loopzero-acp (see Install), and a stored ChatGPT login
import { fileURLToPath } from "node:url";
import { Agent, type CustomTool } from "loopzero-sdk";
import { serveAcp } from "loopzero-acp";
import { connectAcpAgent } from "loopzero-acp/client";

if (process.argv.includes("--serve")) {
  // The server: this same file, started again as a child process, serving over its stdin and stdout.
  // Tools as plain objects with a JSON Schema, so this file needs no zod.
  const readFile: CustomTool = {
    name: "read_file",
    description: "Read a file in the workspace.",
    inputSchema: { type: "object", properties: { path: { type: "string" } }, required: ["path"] },
    handler: ({ path }) => `contents of ${String(path)}: buy milk`,
  };
  const writeFile: CustomTool = {
    name: "write_file",
    description: "Write a file in the workspace.",
    inputSchema: {
      type: "object",
      properties: { path: { type: "string" }, text: { type: "string" } },
      required: ["path", "text"],
    },
    handler: ({ path }) => `wrote ${String(path)}`,
  };
  await serveAcp({
    agent: (sessionId) =>
      Agent.create({
        model: { id: "openai-chatgpt/gpt-6-luna" },
        agentId: sessionId,
        tools: [readFile, writeFile],
      }),
    info: { name: "demo-coder", version: "1.0.0" },
    permissionDefault: "ask",
    trustedTools: ["read_file"],
    log: () => {}, // keep the server's diagnostics out of this output
  });
} else {
  // The editor. The child gets only the environment passed here, so pass yours: it locates the login.
  const env = Object.fromEntries(
    Object.entries(process.env).filter((entry): entry is [string, string] => entry[1] !== undefined),
  );
  const asked: string[] = [];
  const agent = await connectAcpAgent({
    command: process.execPath,
    args: [...process.execArgv, fileURLToPath(import.meta.url), "--serve"],
    cwd: process.cwd(),
    env,
    async onPermission(request) {
      const options = request.options.map((option) => option.optionId).join(", ");
      asked.push(`${request.toolCall.title} (kind ${request.toolCall.kind}), options ${options} -> deny`);
      return { outcome: { outcome: "selected", optionId: "deny" } };
    },
  });

  const prompt =
    "Call read_file on notes.txt, then call write_file to write 'done' to notes.txt. Then say in one sentence what happened.";
  let reply = "";
  // One entry per call: each update carries the toolCallId of the call it reports on.
  const finished = new Map<string, string>();
  for await (const { update } of agent.prompt(prompt)) {
    if (update.sessionUpdate === "agent_message_chunk" && update.content.type === "text") {
      reply += update.content.text;
    } else if (update.sessionUpdate === "tool_call_update" && update.status !== "in_progress") {
      const first = update.content?.[0];
      const output = first?.type === "content" && first.content.type === "text" ? first.content.text : "";
      finished.set(update.toolCallId, `${update.status} ${output}`);
    }
  }
  // The model's wording changes from run to run, so this prints what the protocol carried, not the words.
  for (const line of asked) console.log(`permission asked: ${line}`);
  for (const line of finished.values()) console.log(`tool_call_update: ${line}`);
  console.log(`agent replied with text: ${reply.trim().length > 0}`);

  // close() stops the child with SIGTERM (SIGKILL after 2 seconds) and waits for it to exit.
  await agent.close();
  console.log("server stopped");
}
