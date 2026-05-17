import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

const docsOptions = {
  schema: pageSchema,
  postprocess: {
    includeProcessedMarkdown: true,
  },
};

const metaOptions = { schema: metaSchema };

export const theocode = defineDocs({
  dir: 'content/theocode',
  docs: docsOptions,
  meta: metaOptions,
});

export const theocreate = defineDocs({
  dir: 'content/theocreate',
  docs: docsOptions,
  meta: metaOptions,
});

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
