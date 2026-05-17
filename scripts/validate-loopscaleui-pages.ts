#!/usr/bin/env tsx
/**
 * validate-loopscaleui-pages — drift gate for the LoopZeroUI section.
 *
 * Compares the set of MDX pages in content/loopscaleui/components/ against the
 * @getloopscale/ui registry catalog and fails the build when:
 *
 *   - a registry item is missing a page (someone bumped @getloopscale/ui without
 *     re-running `pnpm generate:loopscaleui`)
 *   - a page exists for a slug that the registry no longer lists (a
 *     component was removed upstream; the orphan page would 404 the link
 *     when the sidebar updates)
 *
 * T3.2 of loopscaleui-component-previews-2026-05-17-plan.md.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const REGISTRY_INDEX = join(
  ROOT,
  'node_modules/@getloopscale/ui/registry/index.json',
);
const PAGES_DIR = join(ROOT, 'content/loopscaleui/components');

interface RegistryItem {
  name: string;
  type: string;
}

interface RegistryIndex {
  items?: RegistryItem[];
}

function main(): void {
  if (!existsSync(REGISTRY_INDEX)) {
    process.stderr.write(
      `validate-loopscaleui-pages: registry index missing at ${REGISTRY_INDEX}. Run \`pnpm install\` first.\n`,
    );
    process.exit(1);
  }
  const index = JSON.parse(readFileSync(REGISTRY_INDEX, 'utf-8')) as RegistryIndex;
  const expected = new Set(
    (index.items ?? [])
      .filter(
        (item) => item.type === 'registry:ui' || item.type === 'registry:block',
      )
      .map((item) => item.name),
  );

  const actual = new Set<string>();
  if (existsSync(PAGES_DIR)) {
    for (const entry of readdirSync(PAGES_DIR)) {
      if (!entry.endsWith('.mdx')) continue;
      actual.add(entry.slice(0, -'.mdx'.length));
    }
  }

  const missing: string[] = [];
  for (const name of expected) {
    if (!actual.has(name)) missing.push(name);
  }
  const orphans: string[] = [];
  for (const name of actual) {
    if (!expected.has(name)) orphans.push(name);
  }

  const failures: string[] = [];
  if (missing.length > 0) {
    failures.push(
      `Missing ${missing.length} page(s) for registry items — run \`pnpm generate:loopscaleui\` to create them:\n  ${missing.join('\n  ')}`,
    );
  }
  if (orphans.length > 0) {
    failures.push(
      `Found ${orphans.length} orphan page(s) — registry no longer lists these components; delete the MDX or restore the upstream item:\n  ${orphans.join('\n  ')}`,
    );
  }

  if (failures.length > 0) {
    for (const failure of failures) process.stderr.write(`${failure}\n`);
    process.exit(1);
  }

  process.stdout.write(
    `validate-loopscaleui-pages: OK (${expected.size} items in registry, ${actual.size} MDX pages).\n`,
  );
}

main();
