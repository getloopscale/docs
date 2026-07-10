import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions, productTabs } from '@/lib/layout.shared';
import { theokit } from '@/lib/source';
import { AmbientGlow } from '@/components/decorations';
import { TheoUIProviderIsland } from '@/components/theoui-provider-island';
// The `/theokit/ui` component reference renders live `@theokit/ui` previews via
// `<ComponentPreview>`, which need the provider + component CSS in the tree. Mounted
// once at the section layout (dynamic, ssr:false — inert for the overview + /theokit/tui
// pages, which carry no previews). Slide-engine + katex CSS so the /theokit/ui engine
// pages (Whiteboard / Slide / SlideDeck) render.
import '@theokit/ui/slide/themes/default.css';
import '@theokit/ui/slide/themes/violet-forge.css';
import 'katex/dist/katex.min.css';

export default function Layout({ children }: LayoutProps<'/theokit'>) {
  return (
    <DocsLayout
      tree={theokit.getPageTree()}
      {...baseOptions()}
      tabs={productTabs()}
      tabMode="top"
    >
      <AmbientGlow className="right-[-12%] top-[-8%] h-[500px] w-[500px]" />
      <TheoUIProviderIsland>{children}</TheoUIProviderIsland>
    </DocsLayout>
  );
}
