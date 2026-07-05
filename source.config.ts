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

// Ecosystem primitives + database (added 2026-07-05).
export const theoKnowledge = defineDocs({
  dir: 'content/theo-knowledge',
  docs: docsOptions,
  meta: metaOptions,
});

export const theoPrompts = defineDocs({
  dir: 'content/theo-prompts',
  docs: docsOptions,
  meta: metaOptions,
});

export const theoMemory = defineDocs({
  dir: 'content/theo-memory',
  docs: docsOptions,
  meta: metaOptions,
});

export const theoGuardrails = defineDocs({
  dir: 'content/theo-guardrails',
  docs: docsOptions,
  meta: metaOptions,
});

export const theoTraces = defineDocs({
  dir: 'content/theo-traces',
  docs: docsOptions,
  meta: metaOptions,
});

export const theodb = defineDocs({
  dir: 'content/theodb',
  docs: docsOptions,
  meta: metaOptions,
});

export default defineConfig({
  mdxOptions: {},
});
