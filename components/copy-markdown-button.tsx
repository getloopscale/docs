'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

/**
 * "Copy for agents" — copies the current page as Markdown (title + source URL +
 * body) to the clipboard so it can be pasted straight into an AI agent / LLM.
 * The Markdown is built server-side via `getLLMText` and passed in as a string.
 */
export function CopyMarkdownButton({ markdown }: { markdown: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable (insecure context / permission denied) — no-op
    }
  };

  const Icon = copied ? Check : Copy;
  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label="Copy this page as Markdown for AI agents"
      className="not-prose mb-4 inline-flex w-fit items-center gap-1.5 rounded-md border border-fd-border bg-fd-secondary/50 px-2.5 py-1 text-xs font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
    >
      <Icon width={13} height={13} className="shrink-0" aria-hidden />
      {copied ? 'Copied for agents' : 'Copy for agents'}
    </button>
  );
}
