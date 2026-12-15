import type { Metadata } from 'next';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { Space_Grotesk } from 'next/font/google';
import './global.css';

// Space Grotesk is the display face, headings only. Body and code use the fonts that
// `loopzero-ui/fonts.css` self-hosts (Hanken Grotesk and JetBrains Mono), imported in global.css.
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
});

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
      className={`dark ${spaceGrotesk.variable}`}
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
            options: {
              type: 'static',
            },
          }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
