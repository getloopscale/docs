import {
  theocode as theocodeDocs,
  theocreate as theocreateDocs,
  theokit as theokitDocs,
  theokitSdk as theokitSdkDocs,
  theoui as theouiDocs,
  paas as paasDocs,
} from 'collections/server';
import { loader } from 'fumadocs-core/source';

export const theocode = loader({
  baseUrl: '/theocode',
  source: theocodeDocs.toFumadocsSource(),
});

export const theocreate = loader({
  baseUrl: '/theocreate',
  source: theocreateDocs.toFumadocsSource(),
});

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
  theocode,
  theocreate,
  theokit,
  'theokit-sdk': theokitSdk,
  theoui,
  paas,
} as const;
