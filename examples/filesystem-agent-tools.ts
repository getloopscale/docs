import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";
import { LocalFilesystem } from "loopzero-sdk/filesystem";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import {
  createListDirTool,
  createReadFileTool,
  createWriteFileTool,
  ReadTracker,
} from "loopzero-sdk-tools";

// The agent's workspace: one folder with one file in it.
const workspace = await mkdtemp(join(tmpdir(), "loopzero-workspace-"));
await writeFile(join(workspace, "notes.md"), "# Notes\n- draft\n");

// The file tools reach storage only through this backend.
const filesystem = new LocalFilesystem({ basePath: workspace });
const readTracker = new ReadTracker();
const tools = [
  createListDirTool({ projectRoot: workspace, filesystem }),
  createReadFileTool({ projectRoot: workspace, filesystem, readTracker }),
  createWriteFileTool({ projectRoot: workspace, filesystem, readTracker, requireReadBeforeWrite: true }),
];

// A local model that plays one tool call per step, so the output is the same on every run.
const model = await startScriptedModelServer({
  steps: [
    { toolCalls: [{ name: "list_dir", input: { path: "." } }] },
    { toolCalls: [{ name: "write_file", input: { path: "notes.md", content: "# Notes\n- shipped\n" } }] },
    { toolCalls: [{ name: "read_file", input: { path: "notes.md" } }] },
    { toolCalls: [{ name: "write_file", input: { path: "notes.md", content: "# Notes\n- shipped\n" } }] },
    { toolCalls: [{ name: "read_file", input: { path: "../secrets.txt" } }] },
    { text: "notes.md now says the release shipped." },
  ],
});
const agent = await Agent.create({ apiKey: "test", model: model.model, tools });

const result = await (await agent.send("Mark the release as shipped in notes.md.")).wait();
console.log("status:", result.status);
console.log("reply:", result.result);

// What each tool call returned to the model, in order.
const lastRequest = model.requests[model.requests.length - 1];
for (const message of lastRequest?.messages ?? []) {
  if (message.role === "tool") console.log("tool result:", String(message.content));
}

console.log("notes.md on disk:", JSON.stringify(await readFile(join(workspace, "notes.md"), "utf8")));

model.assertConsumed();
await agent.dispose?.();
await model.close();
