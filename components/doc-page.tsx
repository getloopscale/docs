import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/docs/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { InferPageType } from 'fumadocs-core/source';

import { CopyMarkdownButton } from '@/components/copy-markdown-button';
import { getMDXComponents } from '@/components/mdx';
import { getLLMText } from '@/lib/get-llm-text';
import type { loopzero } from '@/lib/source';

// All doc sources share the same loader shape, so one representative type
// accepts every section's source + page (see get-llm-text.ts).
type AnySource = typeof loopzero;

/**
 * Shared renderer for every docs section's `[[...slug]]/page.tsx`. Renders the
 * fumadocs page plus a "Copy for agents" button that copies the page as Markdown.
 * Keeping it here means the button (and its markdown wiring) lives in ONE place
 * instead of being duplicated across all 8 section pages.
 */
export async function DocPage({
  page,
  source,
}: {
  page: InferPageType<AnySource>;
  source: AnySource;
}) {
  const MDX = page.data.body;
  const markdown = await getLLMText(page);

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-2">{page.data.description}</DocsDescription>
      <CopyMarkdownButton markdown={markdown} />
      <DocsBody>
        <MDX components={getMDXComponents({ a: createRelativeLink(source, page) })} />
      </DocsBody>
    </DocsPage>
  );
}
