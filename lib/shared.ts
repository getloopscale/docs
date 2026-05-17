export { twMerge as cn } from 'tailwind-merge';

export const appName = 'LoopScale Docs';

export const gitConfig = {
  user: 'getloopscale',
  repo: 'loopscale-opendocs',
  branch: 'main',
};

export type ProductTier = 'apex' | 'funnel' | 'community';

export interface Product {
  slug: string;
  name: string;
  tagline: string;
  tier: ProductTier;
  contentDir: string;
}

export const products: Product[] = [
  {
    slug: 'loopcode',
    name: 'LoopCode',
    tagline: 'The coding agent with Plan / Code / Infra modes.',
    tier: 'funnel',
    contentDir: 'content/loopcode',
  },
  {
    slug: 'loopscalecreate',
    name: 'LoopStacks',
    tagline: 'Scaffolding for every language and runtime.',
    tier: 'funnel',
    contentDir: 'content/loopscalecreate',
  },
  {
    slug: 'loopzero',
    name: 'LoopZero',
    tagline: 'The Next.js framework for Full-Stack AI Agents.',
    tier: 'funnel',
    contentDir: 'content/loopzero',
  },
  {
    slug: 'loopzero-sdk',
    name: 'LoopZero-SDK',
    tagline: 'Build-your-own-agent toolkit.',
    tier: 'community',
    contentDir: 'content/loopzero-sdk',
  },
  {
    slug: 'loopscaleui',
    name: 'LoopZeroUI',
    tagline: 'React components for agent interfaces.',
    tier: 'community',
    contentDir: 'content/loopscaleui',
  },
  {
    slug: 'paas',
    name: 'LoopScale',
    tagline: 'From prompt to production — a live URL in minutes.',
    tier: 'apex',
    contentDir: 'content/paas',
  },
];
