import type { BaseLayoutProps, LayoutTab } from 'fumadocs-ui/layouts/shared';
import { Home } from 'lucide-react';
import { appName, gitConfig, products } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2">
          <Home className="size-4" aria-hidden />
          {appName}
        </span>
      ),
      url: '/',
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}

/**
 * Cross-product navigation rendered as tabs at the top of every DocsLayout
 * sidebar. Replaces the deprecated `links` approach, which duplicated the
 * page-tree root when a product folder and a nav entry pointed at the same
 * URL.
 */
export function productTabs(): LayoutTab[] {
  return products.map((product) => ({
    url: `/${product.slug}`,
    title: product.name,
    description: product.tagline,
  }));
}
