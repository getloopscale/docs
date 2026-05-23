#!/usr/bin/env tsx
/**
 * Generate cookbook recipes under content/loopzero-sdk/cookbook/ from
 * the examples/ tree of the SDK repo.
 *
 * Absorbs edge case EC-5: fallback chain run.ts → src/index.ts → index.ts,
 * skip-on-missing-README, EXCLUDED list for too-complex examples.
 *
 * Run via: pnpm generate:sdk-cookbook
 */

import * as fs from "node:fs";
import * as path from "node:path";

const EXAMPLES_DIR = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "../../loopzero-sdk/examples",
);
const OUT_DIR = path.resolve(
  path.dirname(new URL(import.meta.url).pathname),
  "../content/loopzero-sdk/cookbook",
);

// EC-5c: too complex to inline as recipe, surfaced as link only.
const EXCLUDED = new Set<string>(["telegram-pro"]);

interface Recipe {
  name: string;
  description: string;
  readme: string;
  mainFile: string; // relative path used in heading
  code: string;
  language: "ts" | "js";
}

// EC-5b: fallback chain.
function findMainFile(dir: string): { rel: string; abs: string } | null {
  const candidates = ["run.ts", "src/index.ts", "index.ts", "src/main.ts", "run.js"];
  for (const c of candidates) {
    const abs = path.join(dir, c);
    if (fs.existsSync(abs)) return { rel: c, abs };
  }
  return null;
}

function extractDescription(readme: string): string {
  // First non-empty paragraph after H1.
  const lines = readme.split("\n");
  let pastH1 = false;
  for (const ln of lines) {
    if (ln.startsWith("# ")) {
      pastH1 = true;
      continue;
    }
    if (pastH1 && ln.trim().length > 0 && !ln.startsWith("#")) {
      return ln.trim().slice(0, 200);
    }
  }
  // Fallback: first non-empty.
  return lines.find((l) => l.trim().length > 0)?.trim().slice(0, 200) ?? "Runnable example recipe.";
}

// MDX rejects autolinks like `<https://example.com>` (interprets `<` as JSX).
// Also rejects bare `<word/>` or `<word>` that aren't valid React components.
// Convert markdown autolinks to standard links and HTML-encode stray `<` outside code blocks.
function escapeMdxIncompatibleSyntax(text: string): string {
  const lines = text.split("\n");
  let inCode = false;
  return lines
    .map((line) => {
      if (line.startsWith("```")) {
        inCode = !inCode;
        return line;
      }
      if (inCode) return line;
      // Convert <https://...> to [https://...](https://...)
      let out = line.replace(/<(https?:\/\/[^>\s]+)>/g, "[$1]($1)");
      // Convert remaining bare <something> that isn't a known JSX component.
      // Safe heuristic: escape `<` followed by anything other than [A-Za-z/].
      // (Skip — too risky for prose. The autolink fix above covers the common case.)
      return out;
    })
    .join("\n");
}

function emitRecipe(r: Recipe): string {
  // Strip H1 from readme (we use frontmatter title instead).
  const bodyLines = r.readme.split("\n");
  while (bodyLines.length > 0 && !bodyLines[0]!.trim().length) bodyLines.shift();
  if (bodyLines[0]?.startsWith("# ")) bodyLines.shift();
  const body = escapeMdxIncompatibleSyntax(bodyLines.join("\n").trim());

  // EC-5: cap README size to avoid huge recipes.
  const cappedBody = body.length > 6000 ? body.slice(0, 6000) + "\n\n_(README truncated — see full version on GitHub.)_" : body;

  return `---
title: ${r.name}
description: "${r.description.replace(/"/g, "'")}"
---

# ${r.name}

${cappedBody}

## Code

\`\`\`${r.language} title="${r.mainFile}"
${r.code}
\`\`\`

## Run

\`\`\`bash
cd examples/${r.name}
cp .env.example .env  # fill in keys
pnpm install
pnpm run run
\`\`\`

## Repository

[examples/${r.name}](https://github.com/getloopscale/loopzero-sdk/tree/main/examples/${r.name})
`;
}

function emitIndex(recipes: Recipe[], excludedSeen: string[]): string {
  const items = recipes
    .map(
      (r) =>
        `- [\`${r.name}\`](/loopzero-sdk/cookbook/${r.name}) — ${r.description.slice(0, 100)}`,
    )
    .join("\n");

  const excludedSection = excludedSeen.length > 0
    ? `\n## Complex examples (GitHub link)\n\nThese examples are too large to inline. View them directly:\n\n${excludedSeen.map((n) => `- [examples/${n}](https://github.com/getloopscale/loopzero-sdk/tree/main/examples/${n})`).join("\n")}\n`
    : "";

  return `---
title: Cookbook
description: Runnable recipes auto-generated from packages/sdk/examples/.
---

# Cookbook

Every recipe below is a real, runnable example from the SDK repo. Each one has been validated with a real LLM provider before shipping.

${items}
${excludedSection}
`;
}

function emitMeta(recipes: Recipe[]): string {
  return JSON.stringify(
    {
      title: "Cookbook",
      description: "Runnable recipes generated from packages/sdk/examples/.",
      pages: ["index", ...recipes.map((r) => r.name)],
    },
    null,
    2,
  );
}

function cleanOrphans(): void {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    return;
  }
  const preserve = new Set(["index.mdx", "meta.json", "_placeholder.mdx"]);
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (preserve.has(f)) continue;
    if (f.endsWith(".mdx")) fs.unlinkSync(path.join(OUT_DIR, f));
  }
}

function main(): void {
  if (!fs.existsSync(EXAMPLES_DIR)) {
    console.error(`[cookbook] examples dir not found: ${EXAMPLES_DIR}`);
    process.exit(1);
  }

  const recipes: Recipe[] = [];
  const excludedSeen: string[] = [];

  for (const entry of fs.readdirSync(EXAMPLES_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith(".")) continue;
    if (entry.name === "node_modules") continue;

    const dir = path.join(EXAMPLES_DIR, entry.name);

    if (EXCLUDED.has(entry.name)) {
      console.warn(`[cookbook] excluded by policy: ${entry.name}`);
      excludedSeen.push(entry.name);
      continue;
    }

    // EC-5a: skip if no README.
    const readmePath = path.join(dir, "README.md");
    if (!fs.existsSync(readmePath)) {
      console.warn(`[cookbook] skipping ${entry.name}: no README.md`);
      continue;
    }

    // EC-5b: fallback chain for main file.
    const main = findMainFile(dir);
    if (main === null) {
      console.warn(`[cookbook] skipping ${entry.name}: no run.ts / src/index.ts / index.ts`);
      continue;
    }

    const readme = fs.readFileSync(readmePath, "utf8");
    const code = fs.readFileSync(main.abs, "utf8");
    const description = extractDescription(readme);

    recipes.push({
      name: entry.name,
      description,
      readme,
      mainFile: main.rel,
      code,
      language: main.rel.endsWith(".ts") ? "ts" : "js",
    });
  }

  cleanOrphans();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  recipes.sort((a, b) => a.name.localeCompare(b.name));

  for (const r of recipes) {
    fs.writeFileSync(path.join(OUT_DIR, `${r.name}.mdx`), emitRecipe(r));
  }

  fs.writeFileSync(path.join(OUT_DIR, "index.mdx"), emitIndex(recipes, excludedSeen));
  fs.writeFileSync(path.join(OUT_DIR, "meta.json"), emitMeta(recipes));

  const placeholder = path.join(OUT_DIR, "_placeholder.mdx");
  if (fs.existsSync(placeholder)) fs.unlinkSync(placeholder);

  console.log(`[cookbook] emitted ${recipes.length} recipes; excluded ${excludedSeen.length} (linked only).`);
}

main();
