# loopscale-opendocs

Unified documentation site for the LoopScale ecosystem — LoopZero, LoopZero-SDK, LoopZeroUI, and LoopScale — in one Next.js + Fumadocs app.

**Production:** [`https://docs.getloopscale.com`](https://docs.getloopscale.com) (Cloudflare Pages · auto-renewed TLS via Google Trust Services)
**Preview alias:** [`https://loopscale-opendocs.pages.dev`](https://loopscale-opendocs.pages.dev) (every deploy gets its own `<hash>.loopscale-opendocs.pages.dev` URL too)

## Sections

| Path | Product | Tier |
|---|---|---|
| `/loopzero` | LoopZero — Next.js framework for Full-Stack AI Agents | Funnel (OSS) |
| `/loopzero-sdk` | LoopZero-SDK — build-your-own-agent SDK | Community auxiliary (OSS) |
| `/loopscaleui` | LoopZeroUI — React components for agent UIs | Community auxiliary (OSS) |
| `/paas` | LoopScale — managed deploy runtime | Apex (commercial) |

The landing page is the funnel anchor: it routes developers through the journey LoopZero → LoopScaleCloud.

## Stack

- Next.js 16 (App Router)
- Fumadocs 16.8.x (`core` + `mdx` + `ui`) — MIT-licensed
- Tailwind 4
- TypeScript 6

Bootstrapped from `referencias/fumadocs/examples/next/`. See [`CLAUDE.md`](./CLAUDE.md) for the full project contract.

## Local Development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Purpose |
|---|---|
| `pnpm dev` | Start dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve production build |
| `pnpm types:check` | Run `fumadocs-mdx`, generate Next types, then `tsc --noEmit` |
| `pnpm clean` | Remove `.next/`, `.source/`, and `out/` |
| `pnpm pages:build` | Static export build (`out/`) + `.nojekyll` marker |
| `pnpm pages:dev` | Preview the export locally at `http://127.0.0.1:8788` |

## Adding Content

Each product owns its own content folder:

```
content/<product>/
├── meta.json     # sidebar order
└── *.mdx         # pages (validated against pageSchema)
```

See [Fumadocs docs](https://fumadocs.dev/docs/mdx) for full MDX collection options.

## Deployment

Live on **Cloudflare Pages** as a fully static export (`output: 'export'`).

| Surface | URL |
|---|---|
| Production custom domain | https://docs.getloopscale.com |
| Pages project alias | https://loopscale-opendocs.pages.dev |
| Per-deploy preview | `https://<hash>.loopscale-opendocs.pages.dev` |

### Publish

Merging into `main` publishes the site: `.github/workflows/deploy.yml` checks the types, builds and uploads `out/`. Pull requests run the same build without publishing. The workflow needs the secret `CLOUDFLARE_API_TOKEN` (Pages edit) and the variable `CLOUDFLARE_ACCOUNT_ID`.

When the site needs server-side features (dynamic search, OG generation, ISR), the path is [OpenNext for Cloudflare](https://opennext.js.org/cloudflare) — the codebase is compatible (no `runtime: 'edge'`, Shiki JavaScript regex engine).

## License

This repository's source is owned by getloopscale. Fumadocs (the framework) is MIT-licensed by Fuma Nama and used as a runtime dependency.
