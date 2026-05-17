import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

const docsOptions = {
  schema: pageSchema,
  postprocess: {
    includeProcessedMarkdown: true,
  },
};

const metaOptions = { schema: metaSchema };

export const loopcode = defineDocs({
  dir: 'content/loopcode',
  docs: docsOptions,
  meta: metaOptions,
});

export const loopscalecreate = defineDocs({
  dir: 'content/loopscalecreate',
  docs: docsOptions,
  meta: metaOptions,
});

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

export default defineConfig({
  mdxOptions: {},
});
