'use client';

// `loopzero-ui` calls `React.createContext` at module top, so it only loads in the browser.
// The provider wraps the preview and nothing else: the page text around it has to stay in the
// static HTML, which is what search engines and AI crawlers read.
import { DynamicCodeBlock } from 'fumadocs-ui/components/dynamic-codeblock';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { ReactNode } from 'react';
import { LoopZeroUIProviderIsland } from './loopscaleui-provider-island';
import { PreviewErrorBoundary } from './preview-error-boundary';
import {
  generatePreviewCode,
  isTrivialCode,
} from '@/lib/generate-preview-code';

/**
 * ComponentPreview — MDX-friendly tabs that render a live loopzero-ui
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
 *   - children: the rendered preview (live React). Rendered inside
 *     `<LoopZeroUIProviderIsland>`, which this component mounts.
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
  registryBase = 'https://getloopscale.github.io/loopzero-ui/r',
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
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border">
      <Tabs items={['Preview', 'Code']}>
        <Tab value="Preview">
          {/* The error boundary catches per-preview crashes — common when
           * MDX invokes a component without the props it expects (e.g.
           * `<AgentTimeline />` instead of `<AgentTimeline events={[…]}/>`).
           * One broken preview must NOT take down the rest of the page. */}
          <PreviewErrorBoundary name={name}>
            <div className="flex min-h-[180px] items-center justify-center bg-fd-background p-8">
              <LoopZeroUIProviderIsland>{children}</LoopZeroUIProviderIsland>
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
