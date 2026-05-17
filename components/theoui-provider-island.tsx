'use client';

import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';

/**
 * TheoUIProviderIsland — one `<TheoUIProvider>` per page, mounted lazily on
 * the client. The `@usetheo/ui` bundle calls `React.createContext` at module
 * top, so it must not evaluate during SSR (`ssr: false`). Wrapped in
 * `next/dynamic` so the import only fires in the browser.
 *
 * Why one per page (vs one per `<ComponentPreview>`):
 *   Each TheoUIProvider mounts ThemeProvider state, font-injection effects,
 *   and the Toast viewport. Multiplying it by the number of previews on a
 *   page burns measurable Total Blocking Time during hydration. Lifting the
 *   provider into the `/theoui` layout means a button.mdx with 3 preview
 *   blocks pays the provider cost once, not three times.
 *
 *   Lighthouse Performance budget follow-up `theoui-docs-performance-budget`
 *   tracks this and remaining perf wins (interaction-deferred mounting,
 *   font subsetting). This component is the first step.
 */
const TheoUIProvider = dynamic(
  () => import('@usetheo/ui').then((m) => ({ default: m.TheoUIProvider })),
  {
    ssr: false,
    // Empty loading state — page chrome already provides skeleton context;
    // previews render as the SSG markup until the provider hydrates.
    loading: () => null,
  },
);

export function TheoUIProviderIsland({ children }: { children: ReactNode }) {
  return <TheoUIProvider>{children}</TheoUIProvider>;
}
