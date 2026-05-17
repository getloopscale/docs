export { twMerge as cn } from 'tailwind-merge';

export const appName = 'Theo Docs';

export const gitConfig = {
  user: 'usetheo',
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
  {
    slug: 'theocode',
    name: 'TheoCode',
    tagline: 'The coding agent with Plan / Code / Infra modes.',
    tier: 'funnel',
    contentDir: 'content/theocode',
  },
  {
    slug: 'theocreate',
    name: 'TheoCreate',
    tagline: 'Scaffolding for every language and runtime.',
    tier: 'funnel',
    contentDir: 'content/theocreate',
  },
  {
    slug: 'theokit',
    name: 'TheoKit',
    tagline: 'The Next.js framework for Full-Stack AI Agents.',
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
