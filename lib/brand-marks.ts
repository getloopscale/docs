import type { BrandId } from './brand-icons';

/**
 * Products and companies the docs name, keyed by the exact text a page uses for them. A brand with
 * no openly licensed mark (Slack, Teams, Mem0, Honcho, Supermemory) gets a plain icon for what it
 * does instead of a copied logo.
 */
export type Mark = { brand: BrandId } | { generic: 'channel' | 'people' | 'sms' | 'mail' | 'memory' };

const marks: Record<string, Mark> = {
  openrouter: { brand: 'openrouter' },
  openai: { brand: 'openai' },
  anthropic: { brand: 'anthropic' },
  claude: { brand: 'claude' },
  google: { brand: 'google' },
  gemini: { brand: 'gemini' },
  bedrock: { brand: 'bedrock' },
  vertex: { brand: 'vertexai' },
  mistral: { brand: 'mistral' },
  groq: { brand: 'groq' },
  ollama: { brand: 'ollama' },
  deepseek: { brand: 'deepseek' },
  xai: { brand: 'xai' },
  telegram: { brand: 'telegram' },
  whatsapp: { brand: 'whatsapp' },
  line: { brand: 'line' },
  discord: { brand: 'discord' },
  mattermost: { brand: 'mattermost' },
  matrix: { brand: 'matrix' },
  slack: { generic: 'channel' },
  teams: { generic: 'people' },
  sms: { generic: 'sms' },
  email: { generic: 'mail' },
  github: { brand: 'github' },
  'github auth': { brand: 'github' },
  drizzle: { brand: 'drizzle' },
  'db (drizzle)': { brand: 'drizzle' },
  stripe: { brand: 'stripe' },
  mem0: { generic: 'memory' },
  honcho: { generic: 'memory' },
  supermemory: { generic: 'memory' },
};

/** The brand a label names: the label itself, or the last part of a `loopzero-<kind>-<brand>` package. */
export function markFor(label: string | undefined): Mark | undefined {
  if (!label) return undefined;
  const text = label.trim().toLowerCase();
  const pkg = /^loopzero-(?:gateway|memory|auth|plugin)-([a-z0-9]+)$/.exec(text);
  return marks[pkg ? pkg[1] : text];
}

