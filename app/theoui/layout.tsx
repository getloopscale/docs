import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions, productTabs } from '@/lib/layout.shared';
import { theoui } from '@/lib/source';
import { AmbientGlow } from '@/components/decorations';
import { TheoUIProviderIsland } from '@/components/theoui-provider-island';
// Slide engine CSS (violet-forge first so the default tokens win when a
// preview doesn't pin a theme via frontmatter). Imported once at this
// layout level so every /theoui/engines/* preview shares the styles.
import '@usetheo/ui/slide/themes/default.css';
import '@usetheo/ui/slide/themes/violet-forge.css';
import 'katex/dist/katex.min.css';

export default function Layout({ children }: LayoutProps<'/theoui'>) {
  return (
    <DocsLayout
      tree={theoui.getPageTree()}
      {...baseOptions()}
      tabs={productTabs()}
      tabMode="top"
    >
      <AmbientGlow className="right-[-12%] top-[-8%] h-[500px] w-[500px]" />
      <TheoUIProviderIsland>{children}</TheoUIProviderIsland>
    </DocsLayout>
  );
}
