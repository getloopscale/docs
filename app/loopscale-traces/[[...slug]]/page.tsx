import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DocPage } from '@/components/doc-page';
import { loopScaleTraces } from '@/lib/source';

export default async function Page(props: PageProps<'/loopscale-traces/[[...slug]]'>) {
  const params = await props.params;
  const page = loopScaleTraces.getPage(params.slug);
  if (!page) notFound();

  return <DocPage page={page} source={loopScaleTraces} />;
}

export async function generateStaticParams() {
  return loopScaleTraces.generateParams();
}

export async function generateMetadata(
  props: PageProps<'/loopscale-traces/[[...slug]]'>,
): Promise<Metadata> {
  const params = await props.params;
  const page = loopScaleTraces.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
