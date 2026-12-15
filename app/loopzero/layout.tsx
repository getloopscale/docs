import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions, productTabs } from '@/lib/layout.shared';
import { loopzero } from '@/lib/source';
import { AmbientGlow } from '@/components/decorations';
// Slide engine and katex CSS for the Whiteboard, Slide and SlideDeck previews under
// `/loopzero/ui`. The `loopzero-ui` provider is mounted by `<ComponentPreview>`.
import 'loopzero-ui/slide/themes/default.css';
import 'loopzero-ui/slide/themes/loopscale.css';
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
      {children}
    </DocsLayout>
  );
}
