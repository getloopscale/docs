import type { ReactNode } from 'react';
import type * as PageTree from 'fumadocs-core/page-tree';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { baseOptions, productTabs } from '@/lib/layout.shared';

/**
 * The frame of every docs section: a top bar with the logo, the product tabs, search and the
 * theme switch, and the section's own tree in the sidebar. Folders start closed, so the sidebar
 * shows the groups of a section and opens the one the reader is in.
 */
export function DocsShell({ tree, children }: { tree: PageTree.Root; children: ReactNode }) {
  // The fallback tree holds every page the sidebar does not list (each API reference symbol, 1224 for
  // loopzero-sdk alone). Sent with every page, it made each one about 3 MB and the build about 6 GB.
  const sidebar: PageTree.Root = { ...tree, fallback: undefined };
  return (
    <DocsLayout
      tree={sidebar}
      {...baseOptions()}
      nav={{ ...baseOptions().nav, mode: 'top' }}
      tabs={productTabs()}
      tabMode="navbar"
      sidebar={{ defaultOpenLevel: 0, collapsible: true }}
    >
      {children}
    </DocsLayout>
  );
}
