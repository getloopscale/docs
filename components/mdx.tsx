import { Card as DefaultCard } from 'fumadocs-ui/components/card';
import { CodeBlockTabsTrigger as DefaultTabsTrigger } from 'fumadocs-ui/components/codeblock';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { ComponentProps } from 'react';
import type { MDXComponents } from 'mdx/types';
import { BrandIcon } from './brand-icon';
import { brandMarkFor } from './brand-mark';
import { ComponentPreview } from './component-preview';
import { PropsTable } from './props-table';
import * as loopscaleuiComponents from './loopscaleui-mdx';
import * as examples from './previews/examples';

/**
 * The wildcard re-export in `loopscaleui-mdx.tsx` pulls in everything
 * `loopzero-ui` exports — including non-component values like `ALL_MODES`,
 * `builtinThemes`, `cn`, variant config objects (`buttonVariants`, etc.).
 * `MDXComponents` insists on values being component-shaped, so we filter
 * down to functions (React components are functions in JSX position).
 *
 * Trade-off: a function-shaped value that isn't a component (e.g. `cn`)
 * still passes the filter and gets registered. That is harmless — MDX
 * never resolves `<cn>` because lowercase identifiers don't fall through
 * the components map. The risk is real only for PascalCase non-component
 * functions, which the package doesn't expose.
 */
function isLikelyComponent(value: unknown): boolean {
  return typeof value === 'function';
}

const componentExports: Record<string, unknown> = Object.fromEntries(
  Object.entries(loopscaleuiComponents).filter(
    ([name, value]) => /^[A-Z]/.test(name) && isLikelyComponent(value),
  ),
);

const packageManagers = new Set(['npm', 'pnpm', 'yarn', 'bun']);

/** The npm, pnpm, Yarn and Bun tabs of an install block, each with its tool's mark. */
function CodeBlockTabsTrigger({ value, children, ...props }: ComponentProps<typeof DefaultTabsTrigger>) {
  return (
    <DefaultTabsTrigger value={value} {...props}>
      {packageManagers.has(value) && <BrandIcon name={value as 'npm'} size={13} className="ls-pm-mark" />}
      {children}
    </DefaultTabsTrigger>
  );
}

/** A card whose title names a product or company shows that product's mark, unless it has an icon already. */
function Card({ icon, title, ...props }: ComponentProps<typeof DefaultCard>) {
  return <DefaultCard icon={icon ?? brandMarkFor(typeof title === 'string' ? title : undefined)} title={title} {...props} />;
}

/** The mark that remark-brand-cells puts before a product's name in a table cell. */
function BrandCellMark({ label }: { label: string }) {
  return <span className="ls-brand-cell">{brandMarkFor(label, 14)}</span>;
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Card,
    CodeBlockTabsTrigger,
    BrandCellMark,
    // T2.1: live loopzero-ui component previews in MDX content.
    ComponentPreview,
    // T4.1: typed prop reference table generated from loopzero-ui's .d.ts.
    // See components/props-table.tsx + scripts/generate-component-props.mjs.
    PropsTable,
    // Re-exports from the client-side bridge so MDX authors write
    // `<Button>` etc. without an `import { Button } from 'loopzero-ui'`
    // (which would pull the bundle into the SSR pass and crash on
    // `React.createContext`). Filtered to function-shaped, PascalCase
    // exports — see isLikelyComponent above for the rationale.
    ...(componentExports as MDXComponents),
    ...(examples as MDXComponents),
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
