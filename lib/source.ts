// SR4 narrative pivot 2026-06-05: LoopCode + LoopStacks removed from ecosystem scope.
import {
  loopzero as loopzeroDocs,
  loopzeroSdk as loopzeroSdkDocs,
  loopscaleui as loopscaleuiDocs,
  paas as paasDocs,
  loopScaleKnowledge as loopScaleKnowledgeDocs,
  loopScalePrompts as loopScalePromptsDocs,
  loopScaleMemory as loopScaleMemoryDocs,
  loopScaleGuardrails as loopScaleGuardrailsDocs,
  loopScaleTraces as loopScaleTracesDocs,
  loopdb as loopdbDocs,
} from 'collections/server';
import { loader } from 'fumadocs-core/source';

export const loopzero = loader({
  baseUrl: '/loopzero',
  source: loopzeroDocs.toFumadocsSource(),
});

export const loopzeroSdk = loader({
  baseUrl: '/loopzero-sdk',
  source: loopzeroSdkDocs.toFumadocsSource(),
});

export const loopscaleui = loader({
  baseUrl: '/loopscaleui',
  source: loopscaleuiDocs.toFumadocsSource(),
});

export const paas = loader({
  baseUrl: '/paas',
  source: paasDocs.toFumadocsSource(),
});

export const loopScaleKnowledge = loader({
  baseUrl: '/loopscale-knowledge',
  source: loopScaleKnowledgeDocs.toFumadocsSource(),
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

export const loopScaleTraces = loader({
  baseUrl: '/loopscale-traces',
  source: loopScaleTracesDocs.toFumadocsSource(),
});

export const loopdb = loader({
  baseUrl: '/loopdb',
  source: loopdbDocs.toFumadocsSource(),
});

export const productSources = {
  loopzero,
  'loopzero-sdk': loopzeroSdk,
  loopscaleui,
  paas,
  'loopscale-knowledge': loopScaleKnowledge,
  'loopscale-prompts': loopScalePrompts,
  'loopmem': loopScaleMemory,
  'loopscale-guardrails': loopScaleGuardrails,
  'loopscale-traces': loopScaleTraces,
  loopdb,
} as const;
