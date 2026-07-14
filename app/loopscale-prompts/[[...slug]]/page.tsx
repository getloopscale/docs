import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DocPage } from '@/components/doc-page';
import { loopScalePrompts } from '@/lib/source';

export default async function Page(props: PageProps<'/loopscale-prompts/[[...slug]]'>) {
  const params = await props.params;
  const page = loopScalePrompts.getPage(params.slug);
  if (!page) notFound();

  return <DocPage page={page} source={loopScalePrompts} />;
}

export async function generateStaticParams() {
  return loopScalePrompts.generateParams();
}

export async function generateMetadata(
  props: PageProps<'/loopscale-prompts/[[...slug]]'>,
): Promise<Metadata> {
  const params = await props.params;
  const page = loopScalePrompts.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
