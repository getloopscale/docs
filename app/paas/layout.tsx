import { DocsShell } from '@/components/docs-shell';
import { paas } from '@/lib/source';

export default function Layout({ children }: LayoutProps<'/paas'>) {
  return <DocsShell tree={paas.getPageTree()}>{children}</DocsShell>;
}
