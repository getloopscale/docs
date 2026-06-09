export { twMerge as cn } from 'tailwind-merge';

export const appName = 'Theo Docs';

export const gitConfig = {
  user: 'Theo',
  repo: 'theo-opendocs',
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
  // SR4 narrative pivot 2026-06-05: TheoCode + TheoCreate removed from ecosystem scope.
  {
    slug: 'theokit',
    name: 'TheoKit',
    tagline: 'Full-stack TypeScript framework for AI agents. RAG, memory, observability built in.',
    tier: 'funnel',
    contentDir: 'content/theokit',
  },
  {
    slug: 'theokit-sdk',
    name: 'TheoKit-SDK',
    tagline: 'Build-your-own-agent toolkit.',
    tier: 'community',
    contentDir: 'content/theokit-sdk',
  },
  {
    slug: 'theoui',
    name: 'TheoUI',
    tagline: 'React components for agent interfaces.',
    tier: 'community',
    contentDir: 'content/theoui',
  },
  {
    slug: 'paas',
    name: 'Theo PaaS',
    tagline: 'From prompt to production — a live URL in minutes.',
    tier: 'apex',
    contentDir: 'content/paas',
  },
];
