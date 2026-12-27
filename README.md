# LoopScale docs

The documentation site for the LoopScale products, built with Next.js and Fumadocs. It is live at
[`https://docs.getloopscale.com`](https://docs.getloopscale.com).

## Sections

Each product is one section of the site:

| Route | Product |
|---|---|
| `/loopzero` | LoopZero: the framework, the SDK (concepts, guides, reference), `loopzero-ui` (`/ui`), `loopzero-tui` (`/tui`), DI, ORM, plugins and gateways |
| `/paas` | LoopScaleCloud, the managed runtime |
| `/loopscale-prompts` | LoopPrompt |
| `/loopmem` | LoopMem |
| `/loopscale-guardrails` | LoopGuardrails |

`/loopscaleui` and `/loopzero-sdk` are old routes; `public/_redirects` sends them to `/loopzero`.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) with `output: 'export'`, so the build writes static files to `out/` |
| Docs engine | Fumadocs (`core`, `mdx`, `ui`), one `defineDocs` collection per product in `source.config.ts` |
| Styling | Tailwind 4, `loopzero-ui` and `@getloopscale/ui` |
| Search | Fumadocs static search |
| Hosting | Cloudflare Pages, from `out/` |
| Language | English only |

## Local development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Purpose |
|---|---|
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build (also writes `public/llms-full.txt`, which is not in git) |
| `pnpm types:check` | Run `fumadocs-mdx`, generate the Next types, then `tsc --noEmit` |
| `pnpm clean` | Remove `.next/`, `.source/` and `out/` |
| `pnpm pages:build` | Static export to `out/` plus the `.nojekyll` marker |
| `pnpm pages:dev` | Preview the export at `http://127.0.0.1:8788` |
| `pnpm reference:generate` | Write every API reference page (SDK, DI, DI agent, ORM) from the installed packages |
| `pnpm props:generate` | Write the props tables of the UI pages (`lib/component-props.json`) from the installed packages |
| `pnpm examples:check` | Run the examples and compare what they print |
| `pnpm examples:record <name>` | Record the output that a page shows and the Run button replays |

Run the two generators after a package update. A manual edit in a `reference/` directory or in
`lib/component-props.json` is lost on the next run. The cookbook in `content/loopzero/guides/` is
edited by hand; do not regenerate it.

## Writing pages

1. Pages are `.mdx` files under `content/<product>/`, with `title` and `description` in the front
   matter. `meta.json` in the same folder sets the sidebar order.
2. A live preview goes inside `<ComponentPreview>`. It loads in the browser only; the text around
   it is in the static HTML.
3. Type check every code sample against the published package before you add it.
4. A runnable example is one file, `examples/<name>.ts`. The page shows it with
   `<include cwd lang="ts" meta='title="run.ts"'>examples/<name>.ts</include>` and opens it with
   `<RunInSandbox example="<name>" />`. `pnpm types:check` compiles it against the installed
   `loopzero-sdk`. An example that calls a model also needs its expected patterns in
   `examples/expectations.json`.
5. A feature section starts with an overview page (what it is, its parts, links to the
   reference, no recipe), then how-to pages that run, titled by the action (`Run an agent`, not
   `Creating an agent`), then a pointer to the reference.
6. No "coming soon" pages. If a feature is not shipped, it has no page.
7. LoopScaleCloud is not open yet: accounts open in waves from January 5, 2027. Say so wherever a
   page tells people to log in or deploy. The site shows no price, plan or credit.
8. Pages under `/paas` stay at the level of `loopscale deploy`, the live URL and rollback. They do
   not name the platform internals (Kubernetes, BuildKit, Argo CD, Cosign, Argo Rollouts).
9. No emojis in code or content.

Changes to the site code get a line under `[Unreleased]` in `CHANGELOG.md`. Content-only changes
do not.

## Publishing

Pull requests to `develop` and `main` run the type check and the build. A push to `main` publishes
the site: `.github/workflows/deploy.yml` builds and uploads `out/` to the Cloudflare Pages project
`loopscale-opendocs`, through the `production` environment, which accepts deployments from `main`
only. The workflow reads the secrets `CLOUDFLARE_API_TOKEN` (Pages edit) and
`CLOUDFLARE_ACCOUNT_ID`.

If the site ever needs server-side features (dynamic search, OG images, ISR), the path is
[OpenNext for Cloudflare](https://opennext.js.org/cloudflare). The code has no `runtime: 'edge'`
and uses the Shiki JavaScript regex engine, so it is compatible.

## License

The source of this repository is owned by getloopscale. Fumadocs is MIT licensed by Fuma Nama and
is used as a dependency.
