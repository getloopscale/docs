import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DocPage } from '@/components/doc-page';
import { paas } from '@/lib/source';

export default async function Page(props: PageProps<'/paas/[[...slug]]'>) {
  const params = await props.params;
  const page = paas.getPage(params.slug);
  if (!page) notFound();

  return <DocPage page={page} source={paas} />;
}

export async function generateStaticParams() {
  return paas.generateParams();
}

export async function generateMetadata(
  props: PageProps<'/paas/[[...slug]]'>,
): Promise<Metadata> {
  const params = await props.params;
  const page = paas.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
