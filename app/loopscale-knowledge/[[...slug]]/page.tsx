import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DocPage } from '@/components/doc-page';
import { loopScaleKnowledge } from '@/lib/source';

export default async function Page(props: PageProps<'/loopscale-knowledge/[[...slug]]'>) {
  const params = await props.params;
  const page = loopScaleKnowledge.getPage(params.slug);
  if (!page) notFound();

  return <DocPage page={page} source={loopScaleKnowledge} />;
}

export async function generateStaticParams() {
  return loopScaleKnowledge.generateParams();
}

export async function generateMetadata(
  props: PageProps<'/loopscale-knowledge/[[...slug]]'>,
): Promise<Metadata> {
  const params = await props.params;
  const page = loopScaleKnowledge.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
