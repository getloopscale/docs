'use client';

// `@getloopscale/ui` is a client-only ESM package that calls `React.createContext`
// at module top. The single `<LoopZeroUIProviderIsland>` lifted into
// `app/loopscaleui/layout.tsx` shields SSR — every `<ComponentPreview>` on the
// page now relies on the shared provider above it. This component itself
// stays purely presentational (Tabs + footer chrome), which trims the
// hydration cost: previously every preview mounted its own provider,
// blowing Lighthouse TBT on pages with multiple preview blocks.
import { DynamicCodeBlock } from 'fumadocs-ui/components/dynamic-codeblock';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { ReactNode } from 'react';
import { PreviewErrorBoundary } from './preview-error-boundary';
import {
  generatePreviewCode,
  isTrivialCode,
} from '@/lib/generate-preview-code';

/**
 * ComponentPreview — MDX-friendly tabs that render a live @getloopscale/ui
 * component on top and its source on the bottom tab.
 *
 * T2.1 of loopscaleui-component-previews-2026-05-17-plan.md. The component
 * also surfaces the canonical shadcn copy-paste command so a developer
 * can either inspect the markup or grab the install snippet without
 * leaving the page.
 *
 * Usage in MDX:
 *
 *   <ComponentPreview name="button" code={`<Button>Deploy</Button>`}>
 *     <Button>Deploy</Button>
 *   </ComponentPreview>
 *
 * Props:
 *   - children: the rendered preview (live React). Must be wrapped in
 *     a LoopZeroUIProvider somewhere up the tree — this is guaranteed by
 *     `app/loopscaleui/layout.tsx` mounting `<LoopZeroUIProviderIsland>` once
 *     per page.
 *   - name: registry item name (used for the install command + URL)
 *   - code: source string shown in the Code tab. Kept as a prop instead
 *     of read from children at build time because Fumadocs MDX runs in
 *     the React render path — we don't have an AST hook to extract the
 *     JSX source automatically. Authors paste it verbatim.
 *   - registryBase: override the registry base URL (defaults to the
 *     GitHub Pages endpoint; brand `ui.getloopscale.com` URL follows after
 *     DNS CNAME).
 */
export interface ComponentPreviewProps {
  children: ReactNode;
  name: string;
  code: string;
  registryBase?: string;
}

export function ComponentPreview({
  children,
  name,
  code,
  registryBase = 'https://getloopscale.github.io/loopscale-ui/r',
}: ComponentPreviewProps) {
  const installCommand = `npx shadcn@latest add ${registryBase}/${name}.json`;

  // If the MDX author hand-wrote a meaningful snippet (e.g.
  // `<Button>Deploy</Button>`), respect it. If they only passed the
  // trivial `<AgentComposer />`, swap in the auto-generated snippet
  // built from `lib/preview-defaults.tsx` so the Code tab reflects
  // what the Preview is actually rendering.
  const resolvedCode = isTrivialCode(code)
    ? (generatePreviewCode(name) ?? code ?? '')
    : code;
  return (
    <div className="my-6 overflow-hidden rounded-xl border border-fd-border">
      <Tabs items={['Preview', 'Code']}>
        <Tab value="Preview">
          {/* The error boundary catches per-preview crashes — common when
           * MDX invokes a component without the props it expects (e.g.
           * `<AgentTimeline />` instead of `<AgentTimeline events={[…]}/>`).
           * One broken preview must NOT take down the rest of the page. */}
          <PreviewErrorBoundary name={name}>
            <div className="flex min-h-[180px] items-center justify-center bg-fd-background p-8">
              {children}
            </div>
          </PreviewErrorBoundary>
        </Tab>
        <Tab value="Code">
          <DynamicCodeBlock lang="tsx" code={resolvedCode} />
        </Tab>
      </Tabs>
      <div className="border-fd-border border-t bg-fd-muted/30 px-4 py-2">
        <p className="font-mono text-fd-muted-foreground text-xs">
          <span className="select-none">$ </span>
          {installCommand}
        </p>
      </div>
    </div>
  );
}
