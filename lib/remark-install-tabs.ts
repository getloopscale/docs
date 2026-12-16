import { visit } from 'unist-util-visit';

type Tree = Parameters<typeof visit>[0];

interface Code {
  type: 'code';
  lang?: string | null;
  meta?: string | null;
  value: string;
}

/**
 * Turns a shell block that only installs or runs a package into an `npm` block, which the
 * built-in `remarkNpm` plugin then renders as npm, pnpm, Yarn and Bun tabs.
 *
 * A block is converted only when every command line in it is one of these forms, so a block that
 * mixes in other commands, or a bare `pnpm install` inside a pnpm workspace, keeps its shell form:
 *
 *   pnpm add [-D] <pkg...>   yarn add [-D] <pkg...>   bun add [-d] <pkg...>   npm install|i <pkg...>
 *   npx <cmd>                pnpm dlx <cmd>           npm create|pnpm create <name>
 *
 * Comment lines (`# ...`) are allowed and dropped, because the tabs show one command per manager.
 */
const DEV_FLAGS = new Set(['-D', '-d', '--dev', '--save-dev']);

function toNpm(line: string): string | undefined {
  const words = line.trim().split(/\s+/);
  const [tool, verb, ...rest] = words;
  if (tool === 'npx' && verb) return line.trim();
  if (tool === 'pnpm' && verb === 'dlx' && rest.length > 0) return `npx ${rest.join(' ')}`;
  if ((tool === 'npm' || tool === 'pnpm' || tool === 'yarn' || tool === 'bun') && verb === 'create' && rest.length > 0) {
    return `npm create ${rest.join(' ')}`;
  }
  const adds =
    ((tool === 'pnpm' || tool === 'yarn' || tool === 'bun') && verb === 'add') ||
    (tool === 'npm' && (verb === 'install' || verb === 'i'));
  if (!adds) return undefined;
  const packages = rest.filter((word) => !DEV_FLAGS.has(word));
  if (packages.length === 0 || packages.some((word) => word.startsWith('-'))) return undefined;
  const dev = rest.some((word) => DEV_FLAGS.has(word));
  return `npm install ${dev ? '-D ' : ''}${packages.join(' ')}`;
}

export function remarkInstallTabs() {
  return (tree: Tree) => {
    visit(tree, 'code', (node) => {
      const code = node as unknown as Code;
      if (!['bash', 'sh', 'shell'].includes(code.lang ?? '') || code.meta) return;
      const lines = code.value.split('\n').filter((line) => line.trim() !== '' && !line.trim().startsWith('#'));
      if (lines.length === 0) return;
      const converted = lines.map(toNpm);
      if (converted.some((line) => line === undefined)) return;
      code.lang = 'npm';
      code.value = converted.join('\n');
    });
  };
}
