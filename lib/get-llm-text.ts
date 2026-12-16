import type { InferPageType } from 'fumadocs-core/source';

import type { loopzero } from '@/lib/source';

// All doc sources are created by the same `loader({...})` call with the same
// content schema, so their page types are structurally identical — typing
// against one representative source accepts pages from any section.
type DocPage = InferPageType<typeof loopzero>;

/**
 * Build the Markdown an AI agent should receive for a page: a title + short
 * description + the canonical source URL, followed by the processed page body.
 * `getText('processed')` yields the page rendered to plain Markdown (the same
 * text the search index uses).
 */
export async function getLLMText(page: DocPage): Promise<string> {
  // The brand marks that remark-brand-cells puts in table cells are decoration, not text.
  const body = (await page.data.getText('processed').catch(() => '')).replace(/<BrandCellMark[^>]*\/>\s?/g, '');
  const header = [
    `# ${page.data.title}`,
    page.data.description ? `\n> ${page.data.description}` : '',
    `\nSource: https://docs.getloopscale.com${page.url}`,
  ]
    .filter(Boolean)
    .join('\n');
  return `${header}\n\n${body}\n`;
}
