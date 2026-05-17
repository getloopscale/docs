import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions, productTabs } from '@/lib/layout.shared';
import { theoui } from '@/lib/source';
import { AmbientGlow } from '@/components/decorations';
import { TheoUIProviderIsland } from '@/components/theoui-provider-island';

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
