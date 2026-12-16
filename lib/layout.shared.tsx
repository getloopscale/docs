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

/** The open-source framework and the services first; the managed runtime last, set apart. */
const tabOrder = ['loopzero', 'loopmem', 'loopscale-prompts', 'loopscale-guardrails', 'paas'];

/** One tab per product, shown in the top bar of every docs section. */
export function productTabs(): LayoutTab[] {
  return tabOrder.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    if (!product) return [];
    return [
      {
        url: `/${product.slug}`,
        title: (
          <span className="ls-tab">
            <ProductMark className="ls-tab-mark" />
            {product.name}
            {product.tier === 'apex' ? <span className="ls-tab-pill">Jan 2027</span> : null}
          </span>
        ),
        description: product.tagline,
        props: product.tier === 'apex' ? { className: 'ls-tab-cloud' } : undefined,
      },
    ];
  });
}
