import type { Metadata } from 'next';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { Geist, Geist_Mono, Space_Grotesk } from 'next/font/google';
import './global.css';

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
});

// Space Grotesk = the marketing site's display face — headings only. Body + code
// stay on Geist / Geist Mono (denser docs read better on Geist, the loopzero-ui
// component previews reference the Geist token, and we avoid a 4-family download).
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
    'Documentation for the LoopScale ecosystem: LoopZero, LoopZero-SDK, LoopZeroUI, and LoopScaleCloud — the full-stack TypeScript framework and managed runtime for AI agents.',
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable}`}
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
