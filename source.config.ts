import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

const docsOptions = {
  schema: pageSchema,
  postprocess: {
    includeProcessedMarkdown: true,
  },
};

const metaOptions = { schema: metaSchema };

// SR4 narrative pivot 2026-06-05: LoopCode + LoopStacks removed from ecosystem scope.
// Content archived to archive/content/{loopcode,loopscalecreate}/ (preserved but not scanned).

export const loopzero = defineDocs({
  dir: 'content/loopzero',
  docs: docsOptions,
  meta: metaOptions,
});

export const loopzeroSdk = defineDocs({
  dir: 'content/loopzero-sdk',
  docs: docsOptions,
  meta: metaOptions,
});

export const loopscaleui = defineDocs({
  dir: 'content/loopscaleui',
  docs: docsOptions,
  meta: metaOptions,
});

export const paas = defineDocs({
  dir: 'content/paas',
  docs: docsOptions,
  meta: metaOptions,
});

// Ecosystem primitives + database (added 2026-07-05).
export const loopScaleKnowledge = defineDocs({
  dir: 'content/loopscale-knowledge',
  docs: docsOptions,
  meta: metaOptions,
});

export const loopScalePrompts = defineDocs({
  dir: 'content/loopscale-prompts',
  docs: docsOptions,
  meta: metaOptions,
});

export const loopScaleMemory = defineDocs({
  dir: 'content/loopmem',
  docs: docsOptions,
  meta: metaOptions,
});

export const loopScaleGuardrails = defineDocs({
  dir: 'content/loopscale-guardrails',
  docs: docsOptions,
  meta: metaOptions,
});

export const loopScaleTraces = defineDocs({
  dir: 'content/loopscale-traces',
  docs: docsOptions,
  meta: metaOptions,
});

export const loopdb = defineDocs({
  dir: 'content/loopdb',
  docs: docsOptions,
  meta: metaOptions,
});

export default defineConfig({
  mdxOptions: {},
});
