// SR4 narrative pivot 2026-06-05: TheoCode + TheoCreate removed from ecosystem scope.
import {
  theokit as theokitDocs,
  theokitSdk as theokitSdkDocs,
  theoui as theouiDocs,
  paas as paasDocs,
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

export const productSources = {
  theokit,
  'theokit-sdk': theokitSdk,
  theoui,
  paas,
} as const;
