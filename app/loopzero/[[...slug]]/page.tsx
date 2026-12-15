import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DocPage } from '@/components/doc-page';
import { loopzero } from '@/lib/source';

export default async function Page(props: PageProps<'/loopzero/[[...slug]]'>) {
  const params = await props.params;
  const page = loopzero.getPage(params.slug);
  if (!page) notFound();

  return <DocPage page={page} source={loopzero} />;
}

export async function generateStaticParams() {
  return loopzero.generateParams();
}

export async function generateMetadata(
  props: PageProps<'/loopzero/[[...slug]]'>,
): Promise<Metadata> {
  const params = await props.params;
  const page = loopzero.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
