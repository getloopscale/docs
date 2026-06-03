import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // Cloudflare Pages target: a fully static export.
  // Trailing slash ensures /theocode and /theocode/ both resolve identically
  // and emit /theocode/index.html, which is what static hosts serve cleanly.
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Tree-shake `lucide-react`. `@theokit/ui` is intentionally NOT here:
  // Next's optimizePackageImports rewrites `import('@theokit/ui/whiteboard')`
  // (and the other engine subpaths) into a barrel reference, breaking the
  // isolated-bundle contract documented in @theokit/ui's CLAUDE.md > Roadmap.
  // The @theokit/ui barrel itself is already ESM with `sideEffects: ['*.css']`,
  // so modern bundlers tree-shake it without this experimental flag.
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default withMDX(config);
