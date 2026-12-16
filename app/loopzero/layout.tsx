import { DocsShell } from '@/components/docs-shell';
import { loopzero } from '@/lib/source';
// Slide engine and katex CSS for the Whiteboard, Slide and SlideDeck previews under
// `/loopzero/ui`. The `loopzero-ui` provider is mounted by `<ComponentPreview>`.
import 'loopzero-ui/slide/themes/default.css';
import 'loopzero-ui/slide/themes/loopscale.css';
import 'katex/dist/katex.min.css';

export default function Layout({ children }: LayoutProps<'/loopzero'>) {
  return <DocsShell tree={loopzero.getPageTree()}>{children}</DocsShell>;
}
