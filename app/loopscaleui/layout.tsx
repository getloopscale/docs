import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions, productTabs } from '@/lib/layout.shared';
import { loopscaleui } from '@/lib/source';
import { AmbientGlow } from '@/components/decorations';
import { LoopZeroUIProviderIsland } from '@/components/loopscaleui-provider-island';
// Slide engine CSS (violet-forge first so the default tokens win when a
// preview doesn't pin a theme via frontmatter). Imported once at this
// layout level so every /loopscaleui/engines/* preview shares the styles.
import '@getloopscale/ui/slide/themes/default.css';
import '@getloopscale/ui/slide/themes/violet-forge.css';
import 'katex/dist/katex.min.css';

export default function Layout({ children }: LayoutProps<'/loopscaleui'>) {
  return (
    <DocsLayout
      tree={loopscaleui.getPageTree()}
      {...baseOptions()}
      tabs={productTabs()}
      tabMode="top"
    >
      <AmbientGlow className="right-[-12%] top-[-8%] h-[500px] w-[500px]" />
      <LoopZeroUIProviderIsland>{children}</LoopZeroUIProviderIsland>
    </DocsLayout>
  );
}
