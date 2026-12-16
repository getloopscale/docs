'use client';

import { Check, ChevronDown, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/**
 * "Copy page" with a menu: copies the page as Markdown for an AI agent, or opens it in Claude or
 * ChatGPT with a prompt that points at the page. The Markdown is built on the server.
 */
export function PageActions({ markdown, url }: { markdown: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The clipboard is unavailable outside a secure context; the button then does nothing.
    }
  };

  const prompt = encodeURIComponent(`Read ${url} and answer my questions about it.`);
  const targets = [
    { label: 'Open in Claude', href: `https://claude.ai/new?q=${prompt}` },
    { label: 'Open in ChatGPT', href: `https://chatgpt.com/?q=${prompt}` },
  ];
  const Icon = copied ? Check : Copy;

  return (
    <div ref={menu} className="ls-page-actions not-prose relative inline-flex">
      <button type="button" onClick={copy} aria-label="Copy this page as Markdown for AI agents">
        <Icon width={14} height={14} aria-hidden />
        {copied ? 'Copied' : 'Copy page'}
      </button>
      <button type="button" aria-label="More page actions" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(!open)}>
        <ChevronDown width={14} height={14} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="ls-page-actions-menu">
          {targets.map((target) => (
            <a key={target.href} role="menuitem" href={target.href} target="_blank" rel="noreferrer noopener">
              {target.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
