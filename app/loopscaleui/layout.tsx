import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions, productTabs } from '@/lib/layout.shared';
import { loopscaleui } from '@/lib/source';
import { AmbientGlow } from '@/components/decorations';
import { LoopZeroUIProviderIsland } from '@/components/loopscaleui-provider-island';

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
