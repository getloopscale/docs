import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DocPage } from '@/components/doc-page';
import { loopScaleGuardrails } from '@/lib/source';

export default async function Page(props: PageProps<'/loopscale-guardrails/[[...slug]]'>) {
  const params = await props.params;
  const page = loopScaleGuardrails.getPage(params.slug);
  if (!page) notFound();

  return <DocPage page={page} source={loopScaleGuardrails} />;
}

export async function generateStaticParams() {
  return loopScaleGuardrails.generateParams();
}

export async function generateMetadata(
  props: PageProps<'/loopscale-guardrails/[[...slug]]'>,
): Promise<Metadata> {
  const params = await props.params;
  const page = loopScaleGuardrails.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
