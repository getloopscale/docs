import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LocalFilesystem, FilesystemSecurityError } from "loopzero-sdk/filesystem";

const basePath = await mkdtemp(join(tmpdir(), "loopzero-files-"));
const fs = new LocalFilesystem({ basePath });

const stat = await fs.writeFile("notes.txt", "ship it");
console.log("wrote notes.txt, size:", stat.size);

console.log("readFile:", await fs.readFile("notes.txt"));
console.log("list:    ", (await fs.list(".")).sort().join(", "));

try {
  await fs.readFile("../run.ts");            // escape the boundary
} catch (err) {
  console.log("traversal blocked:", err instanceof FilesystemSecurityError);
}
