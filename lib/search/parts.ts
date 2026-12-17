import { structure } from 'fumadocs-core/mdx-plugins';
import type { AdvancedIndex } from 'fumadocs-core/search/server';
import { productSources } from '@/lib/source';

// The search index is split into one file per section, because Cloudflare Pages serves files up to 25 MiB
// and one index for the whole site outgrew that. A part is the first two segments of a page URL
// (`/loopzero/tools`), so each section's pages land in the same file.
export function partOf(url: string): string {
  return url.split('/').filter(Boolean).slice(0, 2).join('-') || 'home';
}

async function indexOf(page: { url: string; data: { title?: string; description?: string; getText: (kind: 'processed') => Promise<string> } }): Promise<AdvancedIndex> {
  const text = await page.data.getText('processed').catch(() => '');
  // Code blocks stay out of the index (a search for an API name finds the page by its title, headings and
  // prose), and the generated reference pages are found by their title and description.
  const prose = text.replace(/^(\s*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2\s*$/gm, '');
  return {
    id: page.url,
    title: page.data.title ?? page.url,
    description: page.data.description,
    url: page.url,
    structuredData: structure(page.url.includes('/reference/') ? '' : prose),
  };
}

function allPages() {
  return Object.values(productSources).flatMap((source) => source.getPages());
}

export function searchParts(): string[] {
  return [...new Set(allPages().map((page) => partOf(page.url)))].sort();
}

export async function indexesOf(part: string): Promise<AdvancedIndex[]> {
  return Promise.all(allPages().filter((page) => partOf(page.url) === part).map(indexOf));
}
