import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DocPage } from '@/components/doc-page';
import { loopScaleMemory } from '@/lib/source';

export default async function Page(props: PageProps<'/loopmem/[[...slug]]'>) {
  const params = await props.params;
  const page = loopScaleMemory.getPage(params.slug);
  if (!page) notFound();

  return <DocPage page={page} source={loopScaleMemory} />;
}

export async function generateStaticParams() {
  return loopScaleMemory.generateParams();
}

export async function generateMetadata(
  props: PageProps<'/loopmem/[[...slug]]'>,
): Promise<Metadata> {
  const params = await props.params;
  const page = loopScaleMemory.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
