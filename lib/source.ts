import {
  loopzero as loopzeroDocs,
  paas as paasDocs,
  loopScalePrompts as loopScalePromptsDocs,
  loopScaleMemory as loopScaleMemoryDocs,
  loopScaleGuardrails as loopScaleGuardrailsDocs,
} from 'collections/server';
import { loader } from 'fumadocs-core/source';

import { brandMarkFor } from '@/components/brand-mark';

/** A page's `icon` frontmatter names a product; the sidebar shows that product's mark. */
const icon = (name: string | undefined) => brandMarkFor(name, 15);

export const loopzero = loader({
  baseUrl: '/loopzero',
  icon,
  source: loopzeroDocs.toFumadocsSource(),
});


export const paas = loader({
  baseUrl: '/paas',
  source: paasDocs.toFumadocsSource(),
});

export const loopScalePrompts = loader({
  baseUrl: '/loopscale-prompts',
  source: loopScalePromptsDocs.toFumadocsSource(),
});

export const loopScaleMemory = loader({
  baseUrl: '/loopmem',
  source: loopScaleMemoryDocs.toFumadocsSource(),
});

export const loopScaleGuardrails = loader({
  baseUrl: '/loopscale-guardrails',
  source: loopScaleGuardrailsDocs.toFumadocsSource(),
});

export const productSources = {
  loopzero,
  paas,
  'loopscale-prompts': loopScalePrompts,
  'loopmem': loopScaleMemory,
  'loopscale-guardrails': loopScaleGuardrails,
} as const;
