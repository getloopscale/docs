#!/usr/bin/env tsx
/**
 * Generate `public/llms-full.txt` — the full-corpus machine-readable dump of the
 * docs site, per the llmstxt.org convention.
 *
 * `public/llms.txt` is the curated INDEX (hand-written, links out per product).
 * This file is its companion: every page's prose + code, inlined, so an LLM can
 * ingest the whole documentation in one fetch instead of crawling 900+ pages.
 *
 * MDX -> plain text rules:
 *   - frontmatter is consumed (title/description become the page header)
 *   - `import ... from '...'` lines are dropped (site-local React components)
 *   - standalone JSX tag lines (<Tabs>, </Callout>, ...) are dropped, inner prose kept
 *   - code fences are preserved VERBATIM — the strip is fence-aware, so a ```tsx
 *     sample containing <Component /> is never mangled
 *
 * Run via: pnpm generate:llms-full  (also wired into `build` so it cannot go stale)
 */

import * as fs from "node:fs";
import * as path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const CONTENT_DIR = path.join(ROOT, "content");
const OUT_FILE = path.join(ROOT, "public", "llms-full.txt");
const SITE = "https://docs.getloopscale.com";

/** Recursively collect every .mdx file under a directory, sorted for stable output. */
function collectMdx(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectMdx(full));
    else if (entry.name.endsWith(".mdx")) out.push(full);
  }
  return out;
}

interface Frontmatter {
  title?: string;
  description?: string;
}

/** Split leading `---` frontmatter from the body. Only title/description are used. */
function splitFrontmatter(raw: string): { fm: Frontmatter; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (match === null) return { fm: {}, body: raw };
  const fm: Frontmatter = {};
  for (const line of (match[1] ?? "").split("\n")) {
    const kv = line.match(/^(title|description):\s*(.*)$/);
    if (kv?.[1] !== undefined) {
      fm[kv[1] as "title" | "description"] = (kv[2] ?? "").trim().replace(/^["']|["']$/g, "");
    }
  }
  return { fm, body: match[2] ?? "" };
}

/** A line that is only an opening/closing/self-closing JSX tag (outside code fences). */
const STANDALONE_JSX = /^\s*<\/?[A-Z][\w.]*(\s[^>]*)?\/?>\s*$/;
const IMPORT_LINE = /^\s*import\s.+from\s+['"].+['"];?\s*$/;
const EXPORT_LINE = /^\s*export\s+(const|default|function)\s/;

const CODE_INCLUDE = /^<include cwd lang="(\w+)"[^>]*>([^<]+)<\/include>$/gm;

/** Replace `<include>` tags with the code file they point at, as a fence. */
function inlineCodeIncludes(body: string): string {
  return body.replace(CODE_INCLUDE, (_tag, lang: string, file: string) => {
    const code = fs.readFileSync(path.join(ROOT, file.trim()), "utf-8").trimEnd();
    return `\`\`\`${lang}\n${code}\n\`\`\``;
  });
}

/** Strip MDX machinery while preserving code fences verbatim. */
function mdxToText(body: string): string {
  const lines = body.split("\n");
  const kept: string[] = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      kept.push(line);
      continue;
    }
    if (inFence) {
      kept.push(line); // verbatim — never touch code
      continue;
    }
    if (IMPORT_LINE.test(line) || EXPORT_LINE.test(line)) continue;
    if (STANDALONE_JSX.test(line)) continue;
    kept.push(line);
  }
  // collapse 3+ blank lines left behind by stripped markup
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** `content/loopzero/agents/index.mdx` -> `https://docs.getloopscale.com/loopzero/agents` */
function canonicalUrl(file: string): string {
  const rel = path.relative(CONTENT_DIR, file).replace(/\\/g, "/");
  const noExt = rel.replace(/\.mdx$/, "");
  const slug = noExt.replace(/\/index$/, "");
  return `${SITE}/${slug}`;
}

const files = collectMdx(CONTENT_DIR);
const parts: string[] = [
  "# LoopScale — full documentation corpus",
  "",
  "> Every page of https://docs.getloopscale.com inlined as plain text (llmstxt.org",
  "> `llms-full.txt` convention). The curated index lives at /llms.txt. Generated",
  "> from the MDX sources — code samples are verbatim; site-only React components",
  `> were stripped. Pages: ${files.length}.`,
  "",
  "---",
  "",
];

let skipped = 0;
for (const file of files) {
  const raw = fs.readFileSync(file, "utf-8");
  const { fm, body } = splitFrontmatter(raw);
  const text = mdxToText(inlineCodeIncludes(body));
  if (text.length === 0) {
    skipped += 1;
    continue;
  }
  const url = canonicalUrl(file);
  parts.push(`# ${fm.title ?? path.basename(file, ".mdx")}`);
  parts.push("");
  parts.push(`Source: ${url}`);
  if (fm.description !== undefined && fm.description.length > 0) {
    parts.push("");
    parts.push(fm.description);
  }
  parts.push("");
  parts.push(text);
  parts.push("");
  parts.push("---");
  parts.push("");
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, `${parts.join("\n")}\n`, "utf-8");

const bytes = fs.statSync(OUT_FILE).size;
console.log(
  `[llms-full] ${files.length - skipped} pages -> public/llms-full.txt (${(bytes / 1024 / 1024).toFixed(2)} MB)${
    skipped > 0 ? ` — ${skipped} empty pages skipped` : ""
  }`,
);
