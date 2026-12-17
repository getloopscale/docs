import { PermissionEngine, parsePermissionRules } from "loopzero-sdk";

// A policy written as data: three lists of rule strings. Deny rules are placed first.
const policy = {
  deny: ["shell(rm *)", "read_file(path:**/.env)"],
  ask: ["shell(git push:*)"],
  allow: ["shell(git *)", "shell(ls)", "read_file", "fetch(domain:docs.example.com)"],
};
const rules = parsePermissionRules(policy);
const engine = new PermissionEngine(rules);

const calls: Array<[string, Record<string, unknown>]> = [
  ["shell", { command: "git status" }],
  ["shell", { command: "git push origin main" }],
  ["shell", { command: "git status && rm -rf build" }],
  ["shell", { command: "ls" }],
  ["shell", { command: "ls -la" }],
  ["shell", { command: "echo 'unclosed" }],
  ["read_file", { path: "src/index.ts" }],
  ["read_file", { path: "config/.env" }],
  ["fetch", { url: "https://docs.example.com/guide" }],
  ["fetch", { url: "https://evil.example.net/" }],
];

const strings = policy.deny.length + policy.ask.length + policy.allow.length;
console.log(`${rules.length} engine rules from ${strings} rule strings`);
for (const [tool, args] of calls) {
  console.log(`${engine.evaluate(tool, args).padEnd(6)} ${tool} ${JSON.stringify(args)}`);
}

try {
  parsePermissionRules({ allow: ["shell(git status"] });
} catch (error) {
  const { code, message } = error as { code: string; message: string };
  console.log(`${code}: ${message}`);
}
