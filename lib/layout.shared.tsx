import type { BaseLayoutProps, LayoutTab } from 'fumadocs-ui/layouts/shared';
import { BrandLogo } from '@/components/brand-logo';
import { HeaderLinks } from '@/components/header-links';
import { ProductMark } from '@/components/product-mark';
import { githubUrl, products } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <BrandLogo />,
      url: '/',
    },
    githubUrl,
    links: [
      {
        type: 'custom',
        children: <HeaderLinks />,
      },
    ],
  };
}

/** One tab per product, shown in the top bar of every docs section. */
export function productTabs(): LayoutTab[] {
  return products.map((product) => ({
    url: `/${product.slug}`,
    title: (
      <span className="ls-tab">
        <ProductMark className="ls-tab-mark" />
        {product.name}
      </span>
    ),
    description: product.tagline,
  }));
}
