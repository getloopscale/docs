import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions, productTabs } from '@/lib/layout.shared';
import { loopzero } from '@/lib/source';
import { AmbientGlow } from '@/components/decorations';
import { LoopZeroUIProviderIsland } from '@/components/loopscaleui-provider-island';
// The `/loopzero/ui` component reference renders live `loopzero-ui` previews via
// `<ComponentPreview>`, which need the provider + component CSS in the tree. Mounted
// once at the section layout (dynamic, ssr:false — inert for the overview + /loopzero/tui
// pages, which carry no previews). Slide-engine + katex CSS so the /loopzero/ui engine
// pages (Whiteboard / Slide / SlideDeck) render.
import 'loopzero-ui/slide/themes/default.css';
import 'loopzero-ui/slide/themes/violet-forge.css';
import 'katex/dist/katex.min.css';

export default function Layout({ children }: LayoutProps<'/loopzero'>) {
  return (
    <DocsLayout
      tree={loopzero.getPageTree()}
      {...baseOptions()}
      tabs={productTabs()}
      tabMode="top"
    >
      <AmbientGlow className="right-[-12%] top-[-8%] h-[500px] w-[500px]" />
      <LoopZeroUIProviderIsland>{children}</LoopZeroUIProviderIsland>
    </DocsLayout>
  );
}
