import { mkdtemp, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LocalFilesystem } from "loopzero-sdk/filesystem";

const basePath = await mkdtemp(join(tmpdir(), "loopzero-files-"));
const fs = new LocalFilesystem({ basePath });

// Inside the boundary: parent folders are created for you.
const stat = await fs.writeFile("notes/today.md", "ship it");
console.log("wrote notes/today.md:", stat.size, "bytes, isFile:", stat.isFile);
console.log("readFile:", await fs.readFile("notes/today.md"));
console.log("list(.):", await fs.list("."));
console.log("exists(missing.md):", await fs.exists("missing.md"));

// A symbolic link inside the folder that points outside it.
await symlink(tmpdir(), join(basePath, "outside"));

// Each refusal is a typed error with a stable code.
const readOnly = new LocalFilesystem({ basePath, readOnly: true });
const attempts: [string, () => Promise<unknown>][] = [
  ["readFile('../escape.txt')", () => fs.readFile("../escape.txt")],
  ["readFile('/etc/hostname')", () => fs.readFile("/etc/hostname")],
  ["readFile('outside/x.txt')", () => fs.readFile("outside/x.txt")],
  ["readFile('missing.md')", () => fs.readFile("missing.md")],
  ["read-only writeFile", () => readOnly.writeFile("notes/today.md", "overwrite")],
];
for (const [label, attempt] of attempts) {
  try {
    await attempt();
    console.log(`${label}: allowed`);
  } catch (error) {
    const { name, code } = error as { name: string; code: string };
    console.log(`${label}: ${name} (${code})`);
  }
}
