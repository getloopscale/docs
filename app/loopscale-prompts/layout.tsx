import { DocsShell } from '@/components/docs-shell';
import { loopScalePrompts } from '@/lib/source';

export default function Layout({ children }: LayoutProps<'/loopscale-prompts'>) {
  return <DocsShell tree={loopScalePrompts.getPageTree()}>{children}</DocsShell>;
}
