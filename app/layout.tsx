import type { Metadata } from 'next';
import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import SearchDialog from '@/components/search-dialog';

// Hanken Grotesk and JetBrains Mono come from `loopzero-ui/fonts.css`, imported in global.css.

export const metadata: Metadata = {
  metadataBase: new URL('https://docs.getloopscale.com'),
  title: {
    default: 'LoopScale Docs',
    template: '%s · LoopScale Docs',
  },
  description:
    'Documentation for the LoopScale ecosystem: LoopZero, the full-stack TypeScript framework for AI agents, its SDK and UI libraries, and LoopScaleCloud, the managed runtime.',
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className="dark"
      suppressHydrationWarning
    >
      <body className="flex flex-col min-h-screen">
        <RootProvider
          theme={{
            enabled: true,
            defaultTheme: 'dark',
            attribute: 'class',
          }}
          search={{
            SearchDialog,
          }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
