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
    name: 'TheoCloud',
    tagline: 'The managed runtime — from your project to a live URL in minutes.',
    tier: 'apex',
    contentDir: 'content/paas',
  },
  {
    slug: 'theo-knowledge',
    name: 'Theo Knowledge',
    tagline: 'RAG with citations — drop documents in, get cited answers out.',
    tier: 'community',
    contentDir: 'content/theo-knowledge',
  },
  {
    slug: 'theo-prompts',
    name: 'Theo Prompts',
    tagline: 'Versioned prompts, resolved at runtime — promote without a redeploy.',
    tier: 'community',
    contentDir: 'content/theo-prompts',
  },
  {
    slug: 'theo-memory',
    name: 'Theo Memory',
    tagline: 'Persistent memory for agents — remember, recall, forget, reflect.',
    tier: 'community',
    contentDir: 'content/theo-memory',
  },
  {
    slug: 'theo-guardrails',
    name: 'Theo Guardrails',
    tagline: 'Composable inline guardrails — mask credentials, redact PII, block.',
    tier: 'community',
    contentDir: 'content/theo-guardrails',
  },
  {
    slug: 'theo-traces',
    name: 'Theo Traces',
    tagline: 'OpenTelemetry-native trace explorer for AI agents.',
    tier: 'community',
    contentDir: 'content/theo-traces',
  },
  {
    slug: 'theodb',
    name: 'TheoDB',
    tagline: 'AI + vector search as SQL, inside Postgres.',
    tier: 'apex',
    contentDir: 'content/theodb',
  },
];
