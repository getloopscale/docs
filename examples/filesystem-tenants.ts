import { mkdtemp, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent, type ToolContext } from "loopzero-sdk";
import { type FilesystemProvider, LocalFilesystem } from "loopzero-sdk/filesystem";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { createListDirTool, createWriteFileTool } from "loopzero-sdk-tools";

const root = await mkdtemp(join(tmpdir(), "loopzero-tenants-"));

// Called on every tool call with the tool's context. `context` is what agent.send() was given.
const perTenant: FilesystemProvider = (ctx) => {
  const { context } = ctx as ToolContext;
  const tenant = (context as { tenant?: string } | undefined)?.tenant;
  if (tenant === undefined || !/^[a-z0-9-]+$/.test(tenant)) {
    throw new Error(`no valid tenant in the send context: ${String(tenant)}`);
  }
  return new LocalFilesystem({ basePath: join(root, tenant) });
};

const tools = [
  createWriteFileTool({ projectRoot: root, filesystem: perTenant }),
  createListDirTool({ projectRoot: root, filesystem: perTenant }),
];

// One scripted model for both runs: acme writes a file, then globex lists its own folder.
const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "write_file", input: { path: "plan.md", content: "acme plan" } }] },
    { text: "Saved." },
    { toolCalls: [{ name: "list_dir", input: { path: "." } }] },
    { text: "You have no files yet." },
  ],
});
// One agent per tenant keeps the conversations apart. The tools are built once and shared.
const acme = await Agent.create({ apiKey: "test", model: model.model, tools });
const globex = await Agent.create({ apiKey: "test", model: model.model, tools });

await (await acme.send("Save our plan.", { context: { tenant: "acme" } })).wait();
await (await globex.send("What files do we have?", { context: { tenant: "globex" } })).wait();

for (const request of [model.requests[1], model.requests[3]]) {
  const toolMessage = request?.messages.findLast((m) => m.role === "tool");
  console.log("tool result:", String(toolMessage?.content));
}
for (const tenant of await readdir(root)) {
  console.log(`${tenant}/:`, await readdir(join(root, tenant)));
}

model.assertConsumed();
await acme.dispose?.();
await globex.dispose?.();
await model.close();
