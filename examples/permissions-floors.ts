import { permissionFloorReason } from "loopzero-sdk";

// The floors are anchored to a working directory and a home directory. Fixed here so the output
// is the same on every machine; an agent uses its own cwd and the real home directory.
const where = { cwd: "/work/app", home: "/home/dev" };

const calls: Array<[string, Record<string, unknown>]> = [
  ["shell", { command: "rm -rf /work/app" }],
  ["shell", { command: "rm -rf /work/app/build" }],
  ["shell", { command: "ls && rm -rf /home/dev" }],
  ["shell", { command: "rm -rf $TARGET" }],
  ["write_file", { path: ".git/hooks/pre-commit" }],
  ["edit_file", { file_path: "/home/dev/.ssh/authorized_keys" }],
  ["write_file", { path: ".npmrc" }],
  ["write_file", { path: "src/.env" }],
  ["read_file", { path: ".git/config" }],
];

for (const [tool, args] of calls) {
  const reason = permissionFloorReason(tool, args, where);
  // Print the first clause of the reason: which floor refused and why.
  console.log(`${tool} ${JSON.stringify(args)}\n  -> ${reason === undefined ? "no objection" : reason.split(". ")[0]}`);
}
