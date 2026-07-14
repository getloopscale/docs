import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DocPage } from '@/components/doc-page';
import { loopdb } from '@/lib/source';

export default async function Page(props: PageProps<'/loopdb/[[...slug]]'>) {
  const params = await props.params;
  const page = loopdb.getPage(params.slug);
  if (!page) notFound();

  return <DocPage page={page} source={loopdb} />;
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
