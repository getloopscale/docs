import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions, productTabs } from '@/lib/layout.shared';
import { loopScaleKnowledge } from '@/lib/source';
import { AmbientGlow } from '@/components/decorations';

export default function Layout({ children }: LayoutProps<'/loopscale-knowledge'>) {
  return (
    <DocsLayout
      tree={loopScaleKnowledge.getPageTree()}
      {...baseOptions()}
      tabs={productTabs()}
      tabMode="top"
    >
      <AmbientGlow className="right-[-12%] top-[-8%] h-[500px] w-[500px]" />
      {children}
    </DocsLayout>
  );
}
