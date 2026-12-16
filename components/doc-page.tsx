import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/notebook/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { InferPageType } from 'fumadocs-core/source';

import { brandMarkFor } from '@/components/brand-mark';
import { CloudCard } from '@/components/cloud-card';
import { getMDXComponents } from '@/components/mdx';
import { PageActions } from '@/components/page-actions';
import { getLLMText } from '@/lib/get-llm-text';
import type { loopzero } from '@/lib/source';

// All doc sources share the same loader shape, so one representative type
// accepts every section's source + page (see get-llm-text.ts).
type AnySource = typeof loopzero;

const siteUrl = 'https://docs.getloopscale.com';

/**
 * Shared renderer for every docs section's `[[...slug]]/page.tsx`: breadcrumb, title, the page
 * actions, the body, and the table of contents with the LoopScaleCloud card under it.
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
  const inCloudSection = page.url.startsWith('/paas');

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      breadcrumb={{ enabled: true, includeSeparator: true }}
      tableOfContent={{ footer: inCloudSection ? undefined : <CloudCard /> }}
    >
      <div className="ls-page-head">
        <DocsTitle>
          {page.data.icon && <span className="ls-title-mark">{brandMarkFor(page.data.icon, 22)}</span>}
          {page.data.title}
        </DocsTitle>
        <PageActions markdown={markdown} url={`${siteUrl}${page.url}`} />
      </div>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <MDX components={getMDXComponents({ a: createRelativeLink(source, page) })} />
      </DocsBody>
    </DocsPage>
  );
}
