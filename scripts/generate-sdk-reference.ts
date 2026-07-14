#!/usr/bin/env tsx
/**
 * Generate per-symbol MDX pages under content/loopzero/reference/ from
 * the TypeDoc JSON emitted by `packages/sdk/docs:json`.
 *
 * Absorbs edge cases EC-2 (sanitize filename), EC-3 (pre-clean orphans),
 * EC-4 (escape nested code fences in JSDoc).
 *
 * Run via: pnpm generate:sdk-reference
 */

import * as fs from "node:fs";
import * as path from "node:path";

const SDK_JSON = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "../../loopzero-sdk/packages/sdk/docs-json/api.json",
);
const OUT_DIR = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "../content/loopzero/reference",
);

// TypeDoc kind enum (subset we care about)
const KIND = {
  Class: 128,
  Interface: 256,
  TypeAlias: 2097152,
  Function: 64,
  Variable: 32,
  TypeAliasAlt: 4194304,
} as const;

interface TypeDocNode {
  name: string;
  kind: number;
  children?: TypeDocNode[];
  signatures?: TypeDocNode[];
  comment?: {
    summary?: Array<{ kind: string; text: string }>;
    blockTags?: Array<{ tag: string; content: Array<{ kind: string; text: string }> }>;
  };
  parameters?: TypeDocNode[];
  type?: unknown;
  sources?: Array<{ fileName: string; line: number }>;
}

// EC-2: sanitize filename for FS-safety across OSes
function sanitizeFilename(name: string): string {
  return name.replace(/[\/\\:<>|?*]/g, "-");
}

// EC-4: escape nested code fences so MDX parser doesn't close blocks early
function escapeJsdocCodeFences(text: string): string {
  return text.replace(/```/g, "\\`\\`\\`");
}

function commentSummary(node: TypeDocNode): string {
  const summary = node.comment?.summary ?? [];
  const text = summary
    .map((p) => p.text)
    .join("")
    .trim();
  return text;
}

function commentDescription(node: TypeDocNode): string {
  // Multi-line; preserve paragraph structure but DO escape fences.
  const raw = commentSummary(node);
  if (raw.length === 0) return "_No description available._";
  return escapeJsdocCodeFences(raw);
}

function kindLabel(kind: number): string {
  switch (kind) {
    case KIND.Class:
      return "class";
    case KIND.Interface:
      return "interface";
    case KIND.TypeAlias:
    case KIND.TypeAliasAlt:
      return "type";
    case KIND.Function:
      return "function";
    case KIND.Variable:
      return "constant";
    default:
      return "symbol";
  }
}

function formatTypeAlias(node: TypeDocNode): string {
  // For type aliases we render a one-line signature when possible.
  const t = node.type as { type?: string; name?: string; declaration?: TypeDocNode } | undefined;
  if (t?.type === "reference" && t.name) return `type ${node.name} = ${t.name};`;
  return `type ${node.name}`;
}

function formatFunctionSignature(node: TypeDocNode): string {
  const sig = node.signatures?.[0];
  if (!sig) return `function ${node.name}()`;
  const params = (sig.parameters ?? [])
    .map((p) => `${p.name}: ${(p.type as { name?: string })?.name ?? "unknown"}`)
    .join(", ");
  const ret = (sig.type as { name?: string })?.name ?? "unknown";
  return `function ${node.name}(${params}): ${ret}`;
}

function formatClassSignature(node: TypeDocNode): string {
  // Just list the public members in a code block — full signatures are heavy.
  const members = (node.children ?? [])
    .filter((c) => c.kind === KIND.Function || c.kind === 2048 /* Method */)
    .slice(0, 12)
    .map((c) => `  ${c.name}(...): ...`)
    .join("\n");
  return `class ${node.name} {\n${members || "  // see source for members"}\n}`;
}

function formatSignature(node: TypeDocNode): string {
  switch (node.kind) {
    case KIND.Function:
      return formatFunctionSignature(node);
    case KIND.TypeAlias:
    case KIND.TypeAliasAlt:
      return formatTypeAlias(node);
    case KIND.Class:
      return formatClassSignature(node);
    case KIND.Interface:
      return `interface ${node.name} { /* ... */ }`;
    case KIND.Variable:
      return `const ${node.name}`;
    default:
      return node.name;
  }
}

function sourceLink(node: TypeDocNode): string {
  const src = node.sources?.[0];
  if (!src) return "";
  const file = src.fileName.replace(/^src\//, "packages/sdk/src/");
  return `[\`${src.fileName}:${src.line}\`](https://github.com/getloopscale/loopzero-sdk/blob/main/${file}#L${src.line})`;
}

function emitMdx(node: TypeDocNode): string {
  const desc = commentDescription(node);
  const summaryLine = desc.split("\n")[0]!.slice(0, 160).replace(/"/g, "'");
  const signature = formatSignature(node);
  const source = sourceLink(node);

  return `---
title: ${node.name}
description: "${summaryLine}"
---

import { Callout } from 'fumadocs-ui/components/callout';

# \`${node.name}\`

<Callout type="info">
**Auto-generated** from TypeDoc on each build. Edit the JSDoc in \`packages/sdk/src/\` to change this page.
</Callout>

${desc}

## Signature

\`\`\`ts
${signature}
\`\`\`

## Kind

\`${kindLabel(node.kind)}\`

${source ? `## Source\n\n${source}\n` : ""}
`;
}

// Curate the flat symbol list into domain groups (rendered as sidebar separators).
const DOMAIN_ORDER = [
  "Agent",
  "Building blocks",
  "Workflows",
  "Squad",
  "Memory",
  "Sessions",
  "Handoffs & subagents",
  "Guardrails",
  "Permissions",
  "Scheduling",
  "Budget & cost",
  "Evals",
  "Subscriptions",
  "Server",
  "Concurrency & retry",
  "Errors",
  "Other",
];

// Classify a symbol into a domain by its source file (falls back to its name).
function domainFor(node: TypeDocNode): string {
  const f = node.sources?.[0]?.fileName ?? "";
  const n = node.name;
  if (/Error$/.test(n) || f.includes("errors")) return "Errors";
  if (f.includes("workflow")) return "Workflows";
  if (f.includes("squad")) return "Squad";
  if (f.includes("memory") || /^(ActiveMemory|Memory)/.test(n)) return "Memory";
  if (f.includes("session")) return "Sessions";
  if (f.includes("handoff") || f.includes("subagent") || f.includes("/a2a/")) return "Handoffs & subagents";
  if (f.includes("guardrail") || f.includes("processor")) return "Guardrails";
  if (f.includes("permission")) return "Permissions";
  if (f.includes("cron")) return "Scheduling";
  if (f.includes("budget")) return "Budget & cost";
  if (f.includes("eval")) return "Evals";
  if (f.includes("subscription")) return "Subscriptions";
  if (f.includes("server")) return "Server";
  if (f.includes("concurrency") || f.includes("retry")) return "Concurrency & retry";
  if (
    f.includes("define-tool") ||
    f.includes("define-provider") ||
    f.includes("plugin") ||
    f.includes("skill")
  )
    return "Building blocks";
  if (f.includes("agent") || /^(Agent|SDKAgent)/.test(n)) return "Agent";
  return "Other";
}

function emitMeta(symbols: TypeDocNode[]): string {
  const groups = new Map<string, string[]>();
  for (const s of symbols) {
    const d = domainFor(s);
    if (!groups.has(d)) groups.set(d, []);
    groups.get(d)!.push(sanitizeFilename(s.name));
  }
  const pages: string[] = ["index"];
  for (const domain of DOMAIN_ORDER) {
    const names = groups.get(domain);
    if (!names || names.length === 0) continue;
    pages.push(`---${domain}---`);
    pages.push(...names.sort());
  }
  return JSON.stringify(
    {
      title: "API reference",
      description: "Auto-generated reference for every exported symbol in loopzero-sdk, grouped by domain.",
      pages,
    },
    null,
    2,
  );
}

function emitIndex(symbols: TypeDocNode[]): string {
  const byKind: Record<string, TypeDocNode[]> = {};
  for (const s of symbols) {
    const k = kindLabel(s.kind);
    (byKind[k] ??= []).push(s);
  }
  const sections = Object.entries(byKind)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([kind, items]) =>
        `## ${kind.charAt(0).toUpperCase() + kind.slice(1)}es\n\n${items
          .sort((a, b) => a.name.localeCompare(b.name))
          .map(
            (s) =>
              `- [\`${s.name}\`](/loopzero/reference/${sanitizeFilename(s.name)}) — ${commentSummary(s).split("\n")[0]!.slice(0, 80) || "_no description_"}`,
          )
          .join("\n")}\n`,
    )
    .join("\n");

  return `---
title: API reference
description: Every public symbol in loopzero-sdk, auto-generated from TypeDoc.
---

# API reference

This section is **auto-generated** from TypeDoc on every build. ${symbols.length} symbols exported.

${sections}
`;
}

function collectSymbols(json: { children?: TypeDocNode[] }): TypeDocNode[] {
  const out: TypeDocNode[] = [];
  const interestingKinds = new Set<number>([
    KIND.Class,
    KIND.Interface,
    KIND.TypeAlias,
    KIND.TypeAliasAlt,
    KIND.Function,
    KIND.Variable,
  ]);
  // TypeDoc 0.27+ emits modules (index/errors/cron) as top-level children.
  for (const mod of json.children ?? []) {
    for (const sym of mod.children ?? []) {
      if (interestingKinds.has(sym.kind)) {
        // Dedup by name: prefer the first occurrence (index.ts barrel).
        if (!out.find((o) => o.name === sym.name)) out.push(sym);
      }
    }
  }
  return out;
}

// EC-3: clean orphans pre-emit
function cleanOrphans(): void {
  const preserve = new Set(["index.mdx", "meta.json", "_placeholder.mdx"]);
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    return;
  }
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (preserve.has(f)) continue;
    if (f.endsWith(".mdx")) fs.unlinkSync(path.join(OUT_DIR, f));
  }
}

function main(): void {
  if (!fs.existsSync(SDK_JSON)) {
    console.error(`[generate-sdk-reference] missing ${SDK_JSON} — run \`pnpm docs:json\` in packages/sdk/ first.`);
    process.exit(1);
  }
  const json = JSON.parse(fs.readFileSync(SDK_JSON, "utf8")) as { children?: TypeDocNode[] };
  const symbols = collectSymbols(json);

  cleanOrphans(); // EC-3
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const sym of symbols) {
    const filename = sanitizeFilename(sym.name) + ".mdx"; // EC-2
    fs.writeFileSync(path.join(OUT_DIR, filename), emitMdx(sym));
  }

  fs.writeFileSync(path.join(OUT_DIR, "index.mdx"), emitIndex(symbols));
  fs.writeFileSync(path.join(OUT_DIR, "meta.json"), emitMeta(symbols));

  // Remove the placeholder once we have real content.
  const placeholder = path.join(OUT_DIR, "_placeholder.mdx");
  if (fs.existsSync(placeholder)) fs.unlinkSync(placeholder);

  console.log(`[generate-sdk-reference] emitted ${symbols.length} symbol pages.`);
}

main();
