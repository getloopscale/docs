import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // Cloudflare Pages target: a fully static export.
  // Trailing slash ensures /loopcode and /loopcode/ both resolve identically
  // and emit /loopcode/index.html, which is what static hosts serve cleanly.
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Tree-shake the @getloopscale/ui barrel so each MDX page only ships the few
  // components it actually uses, not the full 99-component bundle. Cuts the
  // per-page JS payload measurably on /loopscaleui/components/* (Lighthouse TBT).
  experimental: {
    optimizePackageImports: ['@getloopscale/ui', 'lucide-react'],
  },
};

export default withMDX(config);
