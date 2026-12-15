import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

const docsOptions = {
  schema: pageSchema,
  postprocess: {
    includeProcessedMarkdown: true,
  },
};

const metaOptions = { schema: metaSchema };

export const loopzero = defineDocs({
  dir: 'content/loopzero',
  docs: docsOptions,
  meta: metaOptions,
});


export const paas = defineDocs({
  dir: 'content/paas',
  docs: docsOptions,
  meta: metaOptions,
});

// Ecosystem primitives.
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

export default defineConfig({
  mdxOptions: {},
});
