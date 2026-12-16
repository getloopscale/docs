export { twMerge as cn } from 'tailwind-merge';

export const appName = 'LoopScale Docs';

export const githubUrl = 'https://github.com/getloopscale';

export const websiteUrl = 'https://www.getloopscale.com/';

/** The LoopScale console is not open yet, so its link goes to the website until it is. */
export const consoleUrl = websiteUrl;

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
    slug: 'loopzero',
    name: 'LoopZero',
    tagline: 'Full-stack TypeScript framework for AI agents. RAG, memory, observability built in.',
    tier: 'funnel',
    contentDir: 'content/loopzero',
  },
  {
    slug: 'paas',
    name: 'LoopScaleCloud',
    tagline: 'The managed runtime for agents and apps. Accounts open in waves from January 5, 2027.',
    tier: 'apex',
    contentDir: 'content/paas',
  },
  {
    slug: 'loopscale-prompts',
    name: 'LoopPrompt',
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
    name: 'LoopGuardrails',
    tagline: 'Composable inline guardrails — mask credentials, redact PII, block.',
    tier: 'community',
    contentDir: 'content/loopscale-guardrails',
  },
];
