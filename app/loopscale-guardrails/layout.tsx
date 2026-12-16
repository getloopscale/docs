import { DocsShell } from '@/components/docs-shell';
import { loopScaleGuardrails } from '@/lib/source';

export default function Layout({ children }: LayoutProps<'/loopscale-guardrails'>) {
  return <DocsShell tree={loopScaleGuardrails.getPageTree()}>{children}</DocsShell>;
}
