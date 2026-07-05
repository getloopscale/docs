export { twMerge as cn } from 'tailwind-merge';

export const appName = 'LoopScale Docs';

export const gitConfig = {
  user: 'LoopScale',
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
  // SR4 narrative pivot 2026-06-05: LoopCode + LoopStacks removed from ecosystem scope.
  {
    slug: 'loopzero',
    name: 'LoopZero',
    tagline: 'Full-stack TypeScript framework for AI agents. RAG, memory, observability built in.',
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
    name: 'LoopScaleCloud',
    tagline: 'The managed runtime — from your project to a live URL in minutes.',
    tier: 'apex',
    contentDir: 'content/paas',
  },
  {
    slug: 'loopscale-knowledge',
    name: 'LoopScale Knowledge',
    tagline: 'RAG with citations — drop documents in, get cited answers out.',
    tier: 'community',
    contentDir: 'content/loopscale-knowledge',
  },
  {
    slug: 'loopscale-prompts',
    name: 'LoopScale Prompts',
    tagline: 'Versioned prompts, resolved at runtime — promote without a redeploy.',
    tier: 'community',
    contentDir: 'content/loopscale-prompts',
  },
  {
    slug: 'loopmem',
    name: 'LoopMem',
    tagline: 'Persistent memory for agents — remember, recall, forget, reflect.',
    tier: 'community',
    contentDir: 'content/loopmem',
  },
  {
    slug: 'loopscale-guardrails',
    name: 'LoopScale Guardrails',
    tagline: 'Composable inline guardrails — mask credentials, redact PII, block.',
    tier: 'community',
    contentDir: 'content/loopscale-guardrails',
  },
  {
    slug: 'loopscale-traces',
    name: 'LoopScale Traces',
    tagline: 'OpenTelemetry-native trace explorer for AI agents.',
    tier: 'community',
    contentDir: 'content/loopscale-traces',
  },
  {
    slug: 'loopdb',
    name: 'LoopDB',
    tagline: 'AI + vector search as SQL, inside Postgres.',
    tier: 'apex',
    contentDir: 'content/loopdb',
  },
];
