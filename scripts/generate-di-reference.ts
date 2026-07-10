#!/usr/bin/env tsx
/**
 * Generate per-symbol MDX reference pages for the three `loopzero-*` DI
 * sub-libraries — `loopzero-di`, `loopzero-di-agent`, `loopzero-orm` — from
 * the TypeDoc JSON each package emits via its own `docs:json` script.
 *
 * Output lands under `content/loopzero/{di,di-agent,orm}/reference/`, mirroring
 * the `content/loopzero-sdk/reference/` layout produced by
 * `generate-sdk-reference.ts`.
 *
 * The `loopzero-di` monorepo is a *sibling* checkout. Its location is resolved
 * from `LOOPZERO_DI_REPO` (absolute path to the repo root) with a relative
 * fallback that assumes the standard `getloopscale/{loopscale-business,loopzero-tools}`
 * layout. Run each package's `pnpm docs:json` first so the `api.json` files
 * exist.
 *
 * Run via: pnpm generate:di-reference
 *
 * Absorbs the same edge cases as the SDK generator: EC-2 (sanitize filename),
 * EC-3 (pre-clean orphans), EC-4 (escape nested code fences in JSDoc), plus
 * EC-DI-1 — TypeDoc flattens single-entryPoint projects, so symbols live
 * directly under `json.children` rather than nested under module children.
 */

import * as fs from "node:fs";
import * as path from "node:path";

const SCRIPT_DIR = path.dirname(new URL(import.meta.url).pathname);
const CONTENT_ROOT = path.resolve(SCRIPT_DIR, "../content/loopzero");

// The loopzero-di monorepo root — override with LOOPZERO_DI_REPO if your
// checkout diverges from the default sibling layout.
const DI_REPO = process.env.LOOPZERO_DI_REPO
  ? path.resolve(process.env.LOOPZERO_DI_REPO)
  : path.resolve(SCRIPT_DIR, "../../../loopzero-tools/loopzero-di");

const GITHUB_BASE = "https://github.com/getloopscale/loopzero-di/blob/main";

interface PackageConfig {
  /** Content folder + URL slug under /loopzero/. */
  slug: string;
  /** Workspace folder under packages/. */
  pkgDir: string;
  /** npm package name, for copy in the generated pages. */
  npmName: string;
}

const PACKAGES: PackageConfig[] = [
  { slug: "di", pkgDir: "di", npmName: "loopzero-di" },
  { slug: "di-agent", pkgDir: "di-agent", npmName: "loopzero-di-agent" },
  { slug: "orm", pkgDir: "orm", npmName: "loopzero-orm" },
];

// TypeDoc kind enum (subset we care about).
const KIND = {
  Class: 128,
  Interface: 256,
  Function: 64,
  Variable: 32,
  TypeAlias: 2097152,
  TypeAliasAlt: 4194304,
  Method: 2048,
  Property: 1024,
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

// EC-2: sanitize filename for FS-safety across OSes.
function sanitizeFilename(name: string): string {
  return name.replace(/[/\\:<>|?*]/g, "-");
}

// EC-4: escape nested code fences so the MDX parser doesn't close blocks early.
function escapeJsdocCodeFences(text: string): string {
  return text.replace(/```/g, "\\`\\`\\`");
}

/**
 * Resolve the comment for a node. Functions carry their JSDoc on the first
 * call signature (`signatures[0].comment`), not on the node itself; classes,
 * interfaces, types and variables carry it directly on `node.comment`.
 */
function nodeComment(node: TypeDocNode): TypeDocNode["comment"] {
  return node.comment ?? node.signatures?.[0]?.comment;
}

function commentSummary(node: TypeDocNode): string {
  return (nodeComment(node)?.summary ?? [])
    .map((p) => p.text)
    .join("")
    .trim();
}

function commentDescription(node: TypeDocNode): string {
  const raw = commentSummary(node);
  if (raw.length === 0) return "_No description available._";
  return escapeJsdocCodeFences(raw);
}

/** Extract the first `@example` block tag, if any. */
function commentExample(node: TypeDocNode): string | null {
  const tag = nodeComment(node)?.blockTags?.find((t) => t.tag === "@example");
  if (!tag) return null;
  const text = tag.content
    .map((c) => c.text)
    .join("")
    .trim();
  return text.length > 0 ? text : null;
}

/**
 * Render an `@example` as a `## Example` section. TypeDoc frequently emits the
 * example already wrapped in a fenced code block; in that case we pass it
 * through verbatim. Otherwise we wrap it in a `ts` fence. We never escape
 * fences here — the block IS meant to be a code block.
 */
function formatExampleSection(example: string): string {
  const trimmed = example.trim();
  const body = trimmed.startsWith("```") ? trimmed : `\`\`\`ts\n${trimmed}\n\`\`\``;
  return `\n## Example\n\n${body}\n`;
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

function typeName(t: unknown): string {
  const node = t as { name?: string; type?: string } | undefined;
  return node?.name ?? "unknown";
}

function formatFunctionSignature(node: TypeDocNode): string {
  const sig = node.signatures?.[0];
  if (!sig) return `function ${node.name}()`;
  const params = (sig.parameters ?? []).map((p) => `${p.name}: ${typeName(p.type)}`).join(", ");
  return `function ${node.name}(${params}): ${typeName(sig.type)}`;
}

function formatClassSignature(node: TypeDocNode): string {
  const members = (node.children ?? [])
    .filter((c) => c.kind === KIND.Method)
    .slice(0, 16)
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
      return `type ${node.name}`;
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

/**
 * Normalize a TypeDoc `fileName` to a monorepo-relative path. TypeDoc is
 * inconsistent across packages: some emit `packages/<pkg>/src/foo.ts`, others
 * emit paths relative to `src/` (e.g. `agent-provider.ts`, `decorators/tool.ts`).
 * Anything not already rooted at `packages/` is assumed to be src-relative.
 */
function normalizeSourcePath(fileName: string, pkgDir: string): string {
  if (fileName.startsWith("packages/")) return fileName;
  return `packages/${pkgDir}/src/${fileName}`;
}

function sourceLink(node: TypeDocNode, pkgDir: string): string {
  const src = node.sources?.[0];
  if (!src) return "";
  const rel = normalizeSourcePath(src.fileName, pkgDir);
  return `[\`${rel}:${src.line}\`](${GITHUB_BASE}/${rel}#L${src.line})`;
}

function emitMdx(node: TypeDocNode, pkg: PackageConfig): string {
  const desc = commentDescription(node);
  const summaryLine = desc.split("\n")[0]!.slice(0, 160).replace(/"/g, "'");
  const signature = formatSignature(node);
  const source = sourceLink(node, pkg.pkgDir);
  const example = commentExample(node);

  return `---
title: ${node.name}
description: "${summaryLine}"
---

import { Callout } from 'fumadocs-ui/components/callout';

# \`${node.name}\`

<Callout type="info">
**Auto-generated** from TypeDoc on each build. Edit the JSDoc in \`${pkg.npmName}\` source to change this page.
</Callout>

${desc}

## Signature

\`\`\`ts
${signature}
\`\`\`

## Kind

\`${kindLabel(node.kind)}\`
${example ? formatExampleSection(example) : ""}${source ? `\n## Source\n\n${source}\n` : ""}`;
}

function emitMeta(pkg: PackageConfig, symbols: TypeDocNode[]): string {
  const pages = ["index", ...symbols.map((s) => sanitizeFilename(s.name)).sort()];
  return JSON.stringify(
    {
      title: "API reference",
      description: `Auto-generated reference for every exported symbol in ${pkg.npmName}.`,
      pages,
    },
    null,
    2,
  );
}

function emitIndex(pkg: PackageConfig, symbols: TypeDocNode[]): string {
  const byKind: Record<string, TypeDocNode[]> = {};
  for (const s of symbols) {
    const k = kindLabel(s.kind);
    (byKind[k] ??= []).push(s);
  }
  const sections = Object.entries(byKind)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([kind, items]) => {
      const heading = `${kind.charAt(0).toUpperCase() + kind.slice(1)}es`;
      const rows = items
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(
          (s) =>
            `- [\`${s.name}\`](/loopzero/${pkg.slug}/reference/${sanitizeFilename(s.name)}) — ${
              commentSummary(s).split("\n")[0]!.slice(0, 80) || "_no description_"
            }`,
        )
        .join("\n");
      return `## ${heading}\n\n${rows}\n`;
    })
    .join("\n");

  return `---
title: API reference
description: Every public symbol in ${pkg.npmName}, auto-generated from TypeDoc.
---

# API reference

This section is **auto-generated** from TypeDoc on every build. ${symbols.length} symbols exported by ${pkg.npmName}.

${sections}`;
}

function collectSymbols(json: TypeDocNode): TypeDocNode[] {
  const out: TypeDocNode[] = [];
  const interesting = new Set<number>([
    KIND.Class,
    KIND.Interface,
    KIND.TypeAlias,
    KIND.TypeAliasAlt,
    KIND.Function,
    KIND.Variable,
  ]);
  const push = (sym: TypeDocNode): void => {
    if (interesting.has(sym.kind) && !out.find((o) => o.name === sym.name)) out.push(sym);
  };
  // EC-DI-1: single-entryPoint projects flatten symbols under json.children.
  // Multi-entryPoint projects nest them one level deeper (module children).
  for (const child of json.children ?? []) {
    if (interesting.has(child.kind)) {
      push(child);
    } else {
      for (const sym of child.children ?? []) push(sym);
    }
  }
  return out;
}

// EC-3: clean orphan MDX pre-emit (preserve nothing — reference is fully generated).
function cleanOrphans(outDir: string): void {
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
    return;
  }
  for (const f of fs.readdirSync(outDir)) {
    if (f.endsWith(".mdx") || f === "meta.json") fs.unlinkSync(path.join(outDir, f));
  }
}

function generatePackage(pkg: PackageConfig): number {
  const apiJson = path.join(DI_REPO, "packages", pkg.pkgDir, "docs-json", "api.json");
  if (!fs.existsSync(apiJson)) {
    console.error(
      `[generate-di-reference] missing ${apiJson}\n` +
        `  → run \`pnpm --filter ${pkg.npmName} run docs:json\` in ${DI_REPO} first,\n` +
        `  → or set LOOPZERO_DI_REPO to the loopzero-di checkout root.`,
    );
    process.exit(1);
  }
  const json = JSON.parse(fs.readFileSync(apiJson, "utf8")) as TypeDocNode;
  const symbols = collectSymbols(json);

  const outDir = path.join(CONTENT_ROOT, pkg.slug, "reference");
  cleanOrphans(outDir);
  fs.mkdirSync(outDir, { recursive: true });

  for (const sym of symbols) {
    const filename = `${sanitizeFilename(sym.name)}.mdx`; // EC-2
    fs.writeFileSync(path.join(outDir, filename), emitMdx(sym, pkg));
  }
  fs.writeFileSync(path.join(outDir, "index.mdx"), emitIndex(pkg, symbols));
  fs.writeFileSync(path.join(outDir, "meta.json"), emitMeta(pkg, symbols));

  console.log(`[generate-di-reference] ${pkg.npmName}: emitted ${symbols.length} symbol pages.`);
  return symbols.length;
}

function main(): void {
  let total = 0;
  for (const pkg of PACKAGES) total += generatePackage(pkg);
  console.log(`[generate-di-reference] done — ${total} symbol pages across ${PACKAGES.length} packages.`);
}

main();
