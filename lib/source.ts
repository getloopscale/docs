// SR4 narrative pivot 2026-06-05: TheoCode + TheoCreate removed from ecosystem scope.
import {
  theokit as theokitDocs,
  theokitSdk as theokitSdkDocs,
  theoui as theouiDocs,
  paas as paasDocs,
  theoKnowledge as theoKnowledgeDocs,
  theoPrompts as theoPromptsDocs,
  theoMemory as theoMemoryDocs,
  theoGuardrails as theoGuardrailsDocs,
  theoTraces as theoTracesDocs,
  theodb as theodbDocs,
} from 'collections/server';
import { loader } from 'fumadocs-core/source';

export const theokit = loader({
  baseUrl: '/theokit',
  source: theokitDocs.toFumadocsSource(),
});

export const theokitSdk = loader({
  baseUrl: '/theokit-sdk',
  source: theokitSdkDocs.toFumadocsSource(),
});

export const theoui = loader({
  baseUrl: '/theoui',
  source: theouiDocs.toFumadocsSource(),
});

export const paas = loader({
  baseUrl: '/paas',
  source: paasDocs.toFumadocsSource(),
});

export const theoKnowledge = loader({
  baseUrl: '/theo-knowledge',
  source: theoKnowledgeDocs.toFumadocsSource(),
});

export const theoPrompts = loader({
  baseUrl: '/theo-prompts',
  source: theoPromptsDocs.toFumadocsSource(),
});

export const theoMemory = loader({
  baseUrl: '/theo-memory',
  source: theoMemoryDocs.toFumadocsSource(),
});

export const theoGuardrails = loader({
  baseUrl: '/theo-guardrails',
  source: theoGuardrailsDocs.toFumadocsSource(),
});

export const theoTraces = loader({
  baseUrl: '/theo-traces',
  source: theoTracesDocs.toFumadocsSource(),
});

export const theodb = loader({
  baseUrl: '/theodb',
  source: theodbDocs.toFumadocsSource(),
});

export const productSources = {
  theokit,
  'theokit-sdk': theokitSdk,
  theoui,
  paas,
  'theo-knowledge': theoKnowledge,
  'theo-prompts': theoPrompts,
  'theo-memory': theoMemory,
  'theo-guardrails': theoGuardrails,
  'theo-traces': theoTraces,
  theodb,
} as const;
