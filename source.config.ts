import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

const docsOptions = {
  schema: pageSchema,
  postprocess: {
    includeProcessedMarkdown: true,
  },
};

const metaOptions = { schema: metaSchema };

// SR4 narrative pivot 2026-06-05: TheoCode + TheoCreate removed from ecosystem scope.
// Content archived to archive/content/{theocode,theocreate}/ (preserved but not scanned).

export const theokit = defineDocs({
  dir: 'content/theokit',
  docs: docsOptions,
  meta: metaOptions,
});

export const theokitSdk = defineDocs({
  dir: 'content/theokit-sdk',
  docs: docsOptions,
  meta: metaOptions,
});

export const theoui = defineDocs({
  dir: 'content/theoui',
  docs: docsOptions,
  meta: metaOptions,
});

export const paas = defineDocs({
  dir: 'content/paas',
  docs: docsOptions,
  meta: metaOptions,
});

export default defineConfig({
  mdxOptions: {},
});
