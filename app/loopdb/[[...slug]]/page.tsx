import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/docs/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { DocsPageContainer } from '@/components/docs-page-container';
import { getMDXComponents } from '@/components/mdx';
import { loopdb } from '@/lib/source';

export default async function Page(props: PageProps<'/loopdb/[[...slug]]'>) {
  const params = await props.params;
  const page = loopdb.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      slots={{ container: DocsPageContainer }}
    >
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(loopdb, page),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return loopdb.generateParams();
}

export async function generateMetadata(
  props: PageProps<'/loopdb/[[...slug]]'>,
): Promise<Metadata> {
  const params = await props.params;
  const page = loopdb.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
