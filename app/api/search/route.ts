import { createSearchAPI } from 'fumadocs-core/search/server';
import { structure } from 'fumadocs-core/mdx-plugins';
import { productSources } from '@/lib/source';

// Required for `output: 'export'` — emits a single JSON the browser fetches
// and indexes client-side via Orama, so there is no runtime server.
export const dynamic = 'force-static';
export const revalidate = false;

// Why `advanced` instead of `simple`:
// fumadocs-core 16.8.11 has a bug in
// node_modules/fumadocs-core/dist/search/client/orama-static.js (line 52)
// — it forwards the wrapper `{ type, db }` to `searchSimple` instead of
// `db.db`, so simple-typed indexes return zero results in the browser.
// The `advanced` branch (line 53) passes `db.db` correctly. Building an
// AdvancedIndex from each page's processed markdown (via the official
// `structure()` helper) keeps us on the working code path.
async function buildIndexes() {
  const all = [];
  for (const source of Object.values(productSources)) {
    for (const page of source.getPages()) {
      const content = await page.data.getText('processed').catch(() => '');
      all.push({
        id: page.url,
        title: page.data.title,
        description: page.data.description,
        url: page.url,
        structuredData: structure(content),
      });
    }
  }
  return all;
}

export const { staticGET: GET } = createSearchAPI('advanced', {
  indexes: buildIndexes,
});
