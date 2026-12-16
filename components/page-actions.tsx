'use client';

import { ArrowUpRight, Check, ChevronDown, Copy, MessageCircle } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { BrandIcon } from '@/components/brand-icon';

type MenuEntry = { label: string; hint: string; icon: ReactNode } & (
  | { href: string; onSelect?: never }
  | { onSelect: () => void; href?: never }
);

/**
 * "Copy page" with a menu: copies the page as Markdown for an AI agent, shows that Markdown, or
 * opens an AI chat with a prompt that points at the page. The Markdown is built on the server.
 * Each chat link was opened by hand on 2026-12-16 and kept only if the prompt arrived in the chat.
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

  const viewMarkdown = () => {
    const blob = new Blob([markdown], { type: 'text/plain;charset=utf-8' });
    window.open(URL.createObjectURL(blob), '_blank', 'noopener');
    setOpen(false);
  };

  const prompt = encodeURIComponent(`Read ${url} and answer my questions about it.`);
  const entries: MenuEntry[] = [
    {
      label: 'View as Markdown',
      hint: 'The page as plain text',
      icon: <BrandIcon name="markdown" size={15} />,
      onSelect: viewMarkdown,
    },
    {
      label: 'Open in ChatGPT',
      hint: 'Ask about this page',
      icon: <BrandIcon name="openai" size={15} />,
      href: `https://chatgpt.com/?q=${prompt}`,
    },
    {
      label: 'Open in Claude',
      hint: 'Ask about this page',
      icon: <BrandIcon name="claude" size={15} />,
      href: `https://claude.ai/new?q=${prompt}`,
    },
    {
      label: 'Open in Perplexity',
      hint: 'Ask about this page',
      icon: <BrandIcon name="perplexity" size={15} />,
      href: `https://www.perplexity.ai/search?q=${prompt}`,
    },
    {
      label: 'Open in T3 Chat',
      hint: 'Ask about this page',
      icon: <MessageCircle width={15} height={15} aria-hidden />,
      href: `https://t3.chat/new?q=${prompt}`,
    },
  ];
  const Icon = copied ? Check : Copy;

  return (
    <div ref={menu} className="ls-page-actions not-prose relative inline-flex">
      <button type="button" onClick={copy} aria-label="Copy this page as Markdown for AI agents">
        <Icon width={14} height={14} aria-hidden />
        {copied ? 'Copied' : 'Copy page'}
      </button>
      <button type="button" aria-label="More page actions" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(!open)}>
        <ChevronDown width={14} height={14} aria-hidden className={open ? 'rotate-180 transition-transform' : 'transition-transform'} />
      </button>
      {open && (
        <div role="menu" className="ls-page-actions-menu">
          {entries.map((entry) => {
            const body = (
              <>
                <span className="ls-page-actions-icon">{entry.icon}</span>
                <span className="ls-page-actions-text">
                  <span>{entry.label}</span>
                  <small>{entry.hint}</small>
                </span>
                <ArrowUpRight width={13} height={13} aria-hidden className="ls-page-actions-out" />
              </>
            );
            return entry.href ? (
              <a key={entry.label} role="menuitem" href={entry.href} target="_blank" rel="noreferrer noopener" onClick={() => setOpen(false)}>
                {body}
              </a>
            ) : (
              <button key={entry.label} type="button" role="menuitem" onClick={entry.onSelect}>
                {body}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
