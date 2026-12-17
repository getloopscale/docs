// Needs: an OpenAI API key in OPENAI_API_KEY
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Agent } from "loopzero-sdk";
import { LocalFilesystem } from "loopzero-sdk/filesystem";
import {
  createListDirTool,
  createReadFileTool,
  createWriteFileTool,
  ReadTracker,
} from "loopzero-sdk-tools";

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

// Note which tools the model called. The model picks the order and may add list_dir, so only two names are checked.
const called = new Set<string>();
for (const tool of tools) {
  const handler = tool.handler.bind(tool);
  tool.handler = (...args: Parameters<typeof handler>) => {
    called.add(tool.name);
    return handler(...args);
  };
}

const agent = await Agent.create({
  model: { id: "openai/gpt-4o-mini" },
  apiKey: process.env.OPENAI_API_KEY,
  systemPrompt: "You edit files in the workspace with the file tools. Answer in one sentence.",
  tools,
});

const result = await (
  await agent.send("In notes.md, replace the line '- draft' with '- shipped'. Keep the rest of the file.")
).wait();
console.log("status:", result.status);
if (result.status === "error") console.log("error:", JSON.stringify(result.error));
console.log("read_file called:", called.has("read_file"));
console.log("write_file called:", called.has("write_file"));

const onDisk = await readFile(join(workspace, "notes.md"), "utf8");
console.log("notes.md says shipped:", onDisk.includes("- shipped") && !onDisk.includes("- draft"));

await agent.dispose();
