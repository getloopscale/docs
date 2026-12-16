import { visit } from 'unist-util-visit';

import { markFor } from './brand-marks';

type Tree = Parameters<typeof visit>[0];
type Node = { type: string; value?: string; children?: Node[]; attributes?: unknown[]; name?: string };

function textOf(node: Node): string {
  if (typeof node.value === 'string') return node.value;
  return (node.children ?? []).map(textOf).join('');
}

/**
 * Puts a product's mark in front of a table row whose first cell is exactly that product's name
 * (`OpenRouter`, `**Mem0**`, `loopzero-gateway-telegram`). Only the first cell of body rows is
 * read, so a column of option names or error codes never gets an icon.
 */
export function remarkBrandCells() {
  return (tree: Tree) => {
    visit(tree, 'table', (table) => {
      const rows = (table as unknown as Node).children ?? [];
      for (const row of rows.slice(1)) {
        const cell = row.children?.[0];
        if (!cell?.children) continue;
        const label = textOf(cell).trim();
        if (!markFor(label)) continue;
        cell.children.unshift({
          type: 'mdxJsxTextElement',
          name: 'BrandCellMark',
          attributes: [{ type: 'mdxJsxAttribute', name: 'label', value: label }],
          children: [],
        });
      }
    });
  };
}
