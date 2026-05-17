import {
  loopcode as loopcodeDocs,
  loopscalecreate as loopscalecreateDocs,
  loopzero as loopzeroDocs,
  loopzeroSdk as loopzeroSdkDocs,
  loopscaleui as loopscaleuiDocs,
  paas as paasDocs,
} from 'collections/server';
import { loader } from 'fumadocs-core/source';

export const loopcode = loader({
  baseUrl: '/loopcode',
  source: loopcodeDocs.toFumadocsSource(),
});

export const loopscalecreate = loader({
  baseUrl: '/loopscalecreate',
  source: loopscalecreateDocs.toFumadocsSource(),
});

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
  loopcode,
  loopscalecreate,
  loopzero,
  'loopzero-sdk': loopzeroSdk,
  loopscaleui,
  paas,
} as const;
