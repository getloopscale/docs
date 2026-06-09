// SR4 narrative pivot 2026-06-05: LoopCode + LoopStacks removed from ecosystem scope.
import {
  loopzero as loopzeroDocs,
  loopzeroSdk as loopzeroSdkDocs,
  loopscaleui as loopscaleuiDocs,
  paas as paasDocs,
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

export const productSources = {
  loopzero,
  'loopzero-sdk': loopzeroSdk,
  loopscaleui,
  paas,
} as const;
