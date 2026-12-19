import { mkdtemp, readdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type FilesystemProvider, LocalFilesystem } from "loopzero-sdk/filesystem";
import { createListDirTool, createWriteFileTool } from "loopzero-sdk-tools";

const root = await mkdtemp(join(tmpdir(), "loopzero-tenants-"));

// Called when a tool call passes the tool's own path checks. Its `context` is what agent.send() was given.
const perTenant: FilesystemProvider = (ctx) => {
  const tenant = (ctx as { context?: { tenant?: unknown } } | undefined)?.context?.tenant;
  if (typeof tenant !== "string" || !/^[a-z0-9-]+$/.test(tenant)) {
    throw new Error(`no valid tenant in the send context: ${String(tenant)}`);
  }
  return new LocalFilesystem({ basePath: join(root, tenant) });
};

// Built once, shared by every tenant.
const writeTool = createWriteFileTool({ projectRoot: root, filesystem: perTenant });
const listTool = createListDirTool({ projectRoot: root, filesystem: perTenant });

// No model here: call each handler with the context an agent run would pass it.
const acme = { context: { tenant: "acme" } };
const globex = { context: { tenant: "globex" } };
console.log("acme write:", await writeTool.handler({ path: "plan.md", content: "acme plan" }, acme));
console.log("globex write:", await writeTool.handler({ path: "plan.md", content: "globex plan" }, globex));
console.log("acme list:", await listTool.handler({ path: "." }, acme));

// A missing or unsafe tenant makes the function throw, and the tool call fails.
for (const ctx of [{}, { context: { tenant: "../acme" } }]) {
  try {
    await writeTool.handler({ path: "plan.md", content: "x" }, ctx);
  } catch (error) {
    console.log("refused:", (error as Error).message);
  }
}

for (const tenant of (await readdir(root)).sort()) {
  console.log(`${tenant}/plan.md:`, await readFile(join(root, tenant, "plan.md"), "utf8"));
}
