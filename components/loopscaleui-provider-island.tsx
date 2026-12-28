'use client';

import { useTheme } from 'fumadocs-ui/provider/base';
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
  // The provider writes its mode on <html>, so it has to be the mode the visitor chose for the
  // site. A fixed mode would paint the whole page with it. The key remounts the preview when the
  // choice changes, because the provider reads `defaultMode` once.
  const { resolvedTheme } = useTheme();
  const mode = resolvedTheme === 'light' ? 'light' : 'dark';
  return (
    <LoopZeroUIProvider key={mode} theme={{ respectSystemMode: false, defaultMode: mode }}>
      {children}
    </LoopZeroUIProvider>
  );
}
