'use client';

import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';

/**
 * LoopZeroUIProviderIsland — one `<LoopZeroUIProvider>` per page, mounted lazily on
 * the client. The `loopzero-ui` bundle calls `React.createContext` at module
 * top, so it must not evaluate during SSR (`ssr: false`). Wrapped in
 * `next/dynamic` so the import only fires in the browser.
 *
 * Why one per page (vs one per `<ComponentPreview>`):
 *   Each LoopZeroUIProvider mounts ThemeProvider state, font-injection effects,
 *   and the Toast viewport. Multiplying it by the number of previews on a
 *   page burns measurable Total Blocking Time during hydration. Lifting the
 *   provider into the `/loopscaleui` layout means a button.mdx with 3 preview
 *   blocks pays the provider cost once, not three times.
 *
 *   Lighthouse Performance budget follow-up `loopscaleui-docs-performance-budget`
 *   tracks this and remaining perf wins (interaction-deferred mounting,
 *   font subsetting). This component is the first step.
 */
const LoopZeroUIProvider = dynamic(
  () => import('loopzero-ui').then((m) => ({ default: m.LoopZeroUIProvider })),
  {
    ssr: false,
    // Empty loading state — page chrome already provides skeleton context;
    // previews render as the SSG markup until the provider hydrates.
    loading: () => null,
  },
);

export function LoopZeroUIProviderIsland({ children }: { children: ReactNode }) {
  // Docs site identity is dark-first across all sections. Without these props,
  // loopzero-ui 0.14.0 ThemeProvider (respectSystemMode default = true,
  // ADR-0009) would flip the /loopscaleui scope to light when the visitor's OS
  // is in light mode, breaking the consistency with the dark Fumadocs chrome
  // on the rest of the site. Opt out of OS detection here.
  return (
    <LoopZeroUIProvider theme={{ respectSystemMode: false, defaultMode: 'dark' }}>
      {children}
    </LoopZeroUIProvider>
  );
}
