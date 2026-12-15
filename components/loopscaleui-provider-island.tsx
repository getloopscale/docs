'use client';

import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';

/**
 * LoopZeroUIProviderIsland mounts `<LoopZeroUIProvider>` in the browser only. The `loopzero-ui`
 * bundle calls `React.createContext` at module top, so it must not evaluate during SSR.
 *
 * Everything passed as `children` is left out of the static HTML, so wrap a live preview with it
 * and never a page or a layout. `<ComponentPreview>` is the one place that mounts it.
 */
const LoopZeroUIProvider = dynamic(
  () => import('loopzero-ui').then((m) => ({ default: m.LoopZeroUIProvider })),
  {
    ssr: false,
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
