import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { ComponentPreview } from './component-preview';
import { PropsTable } from './props-table';
import * as loopscaleuiComponents from './loopscaleui-mdx';

/**
 * The wildcard re-export in `loopscaleui-mdx.tsx` pulls in everything
 * `@getloopscale/ui` exports — including non-component values like `ALL_MODES`,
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

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    // T2.1: live @getloopscale/ui component previews in MDX content.
    ComponentPreview,
    // T4.1: typed prop reference table generated from @getloopscale/ui's .d.ts.
    // See components/props-table.tsx + scripts/generate-component-props.py.
    PropsTable,
    // Re-exports from the client-side bridge so MDX authors write
    // `<Button>` etc. without an `import { Button } from '@getloopscale/ui'`
    // (which would pull the bundle into the SSR pass and crash on
    // `React.createContext`). Filtered to function-shaped, PascalCase
    // exports — see isLikelyComponent above for the rationale.
    ...(componentExports as MDXComponents),
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
