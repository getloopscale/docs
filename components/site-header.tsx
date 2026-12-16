'use client';

import Link from 'next/link';
import { FullSearchTrigger, SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { BrandLogo } from '@/components/brand-logo';
import { HeaderLinks } from '@/components/header-links';
import { productTabs } from '@/lib/layout.shared';
import { githubUrl } from '@/lib/shared';

/** The home page's header, built from the same parts and classes as the docs header so both match. */
export function SiteHeader() {
  return (
    <header id="nd-subnav" data-transparent="false" className="sticky top-0 z-40 flex flex-col border-b">
      <div data-header-body="" className="flex items-center">
        <div className="flex flex-1 items-center">
          <Link href="/" className="inline-flex items-center gap-2.5 font-semibold">
            <BrandLogo />
          </Link>
        </div>
        <FullSearchTrigger hideIfDisabled className="my-auto w-full ps-2.5 max-md:hidden" />
        <div className="flex flex-1 items-center justify-end gap-2">
          <SearchTrigger hideIfDisabled className="p-2 md:hidden" color="ghost" size="icon-sm" />
          <HeaderLinks />
          <a
            href={githubUrl}
            aria-label="GitHub"
            className="text-fd-muted-foreground hover:text-fd-foreground inline-flex size-8 items-center justify-center transition-colors"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
              <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
            </svg>
          </a>
          <ThemeSwitch className="max-md:hidden" />
        </div>
      </div>
      <nav data-header-tabs="" className="flex flex-row overflow-x-auto max-lg:hidden" aria-label="Products">
        {productTabs().map((tab) => (
          <Link
            key={tab.url}
            href={tab.url}
            className={`inline-flex items-center text-nowrap transition-colors ${tab.props?.className ?? ''}`}
          >
            {tab.title}
          </Link>
        ))}
      </nav>
    </header>
  );
}
