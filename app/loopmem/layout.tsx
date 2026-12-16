import { DocsShell } from '@/components/docs-shell';
import { loopScaleMemory } from '@/lib/source';

export default function Layout({ children }: LayoutProps<'/loopmem'>) {
  return <DocsShell tree={loopScaleMemory.getPageTree()}>{children}</DocsShell>;
}
