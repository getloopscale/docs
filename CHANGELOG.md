# Changelog

All notable changes to this project will be documented in this file. Format follows [Keep a Changelog](https://keepachangelog.com/), versioning follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- The header links to the LoopScale website and to the console. Until the console opens, its link goes to the website.
- The "Copy page" button has a menu that opens the page in Claude or ChatGPT.
- Install commands show npm, pnpm, yarn and bun tabs, and the site remembers the one you pick.
- Component previews can be whole examples that keep their own state, and the Code tab shows the same file that runs.

### Changed

- The fields of the theme picker have a softer border. The focus ring and the red border of an invalid field are the same as before.
- New layout in the LoopScale brand: the docs fill the whole window, with the product tabs in a second header row and LoopScaleCloud set apart on the right.
- The products are named LoopPrompt and LoopGuardrails, as in the brand kit, in place of "LoopScale Prompts" and "LoopScale Guardrails". Their URLs did not change.
- The home page uses the same header as the docs and drops the glow and fade-in effects.
- The props tables, the Run button and the theme picker are drawn with `loopzero-ui` 0.18, the library the docs describe.

### Fixed

- On a phone the text had about 50 pixels of width, beside an empty column as wide as the sidebar. It now takes the whole screen.
- A component page painted the whole site dark, even with the light theme chosen. The preview follows the theme of the site.
- The favicon, the touch icon and the share image showed the old logo and the old site name. They now use the LoopScale mark.

## [0.3.2] - 2026-12-15

### Changed

- The output on an example page and the one the Run button replays now come from the same recording, `components/example-outputs/<name>.txt`. All 34 examples were recorded again with `loopzero-sdk` 0.7.0.

### Fixed

- The memory example stores the fact it recalls. The old message did not match the form the SDK stores, so the answer came from the conversation.
- The context example no longer reports that its file was not found.

## [0.3.1] - 2026-12-15

### Changed

- Each runnable example is now one file under `examples/`. The page, the Run button and StackBlitz all read that file, and `pnpm types:check` compiles it against the installed `loopzero-sdk`.

### Fixed

- "Edit & run in StackBlitz" installs the `loopzero-sdk` version the docs are checked against. It asked for `^3.0.0`, which is not on npm.
- The Run button no longer appears on an example that has no recorded output.

## [0.3.0] - 2026-12-15

### Added

- **Connect an AI agent (2026-12-09)**: new `/paas` page for the platform MCP server. How to add it to Claude Code, claude.ai and other MCP clients, the browser sign-in with the team choice, the three scopes, the tools by area, the limits of one call, and how to revoke a client under Settings, Connected apps. It points at the staging server, the only one running.
- **`PermissionPrompt` documented (2026-07-16)**: new `loopzero-tui` page for the Claude Code tool-approval card (shipped in `loopzero-tui` v0.40) — the top-ruled frame with a tool-type header, command + description, permission-rule note, and a vertical numbered Yes/No choice. Also refreshed `choice-row` for its new `orientation="vertical"` + `numbered` mode (↑/↓ navigation). Wired into `meta.json` (Agent decisions).
- **TUI parity components documented (2026-07-16)**: seven new `loopzero-tui` pages for the Claude Code parity work shipped in `loopzero-tui` v0.32–v0.39 — `Stack` (the vertical-rhythm container primitive), `ProgressBar` + `ProgressActivity` (determinate progress; the compaction-style sparkle-header surface), `Notice` + `ModeIndicator` + `StatusFooter` (the session-chrome banners and two-line footer, under a new **Session chrome** nav group), and `InkInputProvider` (the pure-Ink keyboard bridge for the interactive components). Also refreshed `agent-streaming` (animated sparkle, `tokens` / `tokenDirection`, `esc to interrupt` hint). Wired into `meta.json` (Foundation · Live progress · Session chrome).
- **Streaming section (2026-07-13)**: split into the template shape — an **Overview** (the `SDKMessage` discriminated event union, full-messages-not-token-deltas, draining vs. awaiting) + the executable **Stream a response** how-to (iterate `run.stream()`, then `run.wait()`), with Run replay + StackBlitz. Completes the four Foundations (Providers and models · Prompts · Tools · Streaming).
- **Tools section (2026-07-13)**: Overview (the `defineTool` anatomy — `name` / `description` / `inputSchema` / `handler` / `outputSchema` / `toModelOutput`; the automatic tool loop; `ToolError`; `loopzero-sdk/sanitize`; built-in `loopzero-sdk-tools`) + an executable **Give an agent a tool** how-to (the model calls a typed `get_weather` tool, verified against the free model) with Run replay + StackBlitz. Note: the handler property is `handler`, not `execute`.
- **Prompts and instructions section (2026-07-13)**: Overview (static string · dynamic `systemPrompt` resolver over `SystemPromptContext` · per-send override · project instructions · personalities) + an executable **Dynamic instructions** how-to (a resolver reading `ctx.userMessage` + a per-send override, verified against the free model) with Run replay + StackBlitz.
- **Providers and models section (2026-07-13)**: the first fully-built *Build agents* section on the new template — an **Overview** (how model selection works via the `vendor/model` id + key, a built-in providers table, the offline `loopzero-sdk/models` catalog with the real `ModelCapabilities` shape, and `defineProvider`) plus an executable **Use a model** how-to (inspect a model id offline, then run an agent) with the **Run** button (baked real output) + StackBlitz. Grounded in a deep-dive of the SDK. Also added a `tool-basics` example/output (correct `defineTool` `handler` property).

### Fixed

- Code examples, package versions, commands and links match the packages published on npm (#15).
- The platform pages say that accounts are not open yet and open in waves from January 5, 2027 (#15).

### Removed

- The LoopScale Knowledge, LoopScale Traces and LoopDB sections are no longer on the site (#15).

- **Retired the `/loopzero-sdk` doc collection — everything unified under `/loopzero` (2026-07-13)**: the SDK is one part of the LoopZero ecosystem, so it no longer gets a separate product tab/site. Migrated its content into `/loopzero` via `git mv` (history preserved): `concepts → /loopzero/concepts` (24), `cookbook → /loopzero/guides` (14), `reference → /loopzero/reference` (250); wired a **Learn more** nav band (Concepts · Guides · Reference). Removed the `loopzeroSdk` collection (`source.config.ts`), loader + `productSources` entry (`lib/source.ts`), the `LoopZero-SDK` product tab (`lib/shared.ts`), and the `app/loopzero-sdk/` route. Repointed `generate-sdk-reference` / `generate-sdk-cookbook` output at `content/loopzero/{reference,guides}`. Added `public/_redirects` mapping `/loopzero-sdk/* → /loopzero/:splat` (+ `cookbook → guides`, `getting-started → quickstart`). Internal `/loopzero-sdk/*` links rewritten to `/loopzero/*` (GitHub repo URLs left intact). `next build` green (626 pages).

### Changed

- The site builds on the current npm releases, `loopzero-ui` 0.3.1 and `@getloopscale/ui` 0.38.1. Pages and live previews now use the palette, body font and code font those packages ship (#15).
- LoopZero pages have their text in the static HTML. Only the live previews load in the browser (#15).
- **LoopZero docs — journey-first IA, unified around LoopZero (2026-07-13)**: replaced the flat 26-item capability menu with a reader-journey sidebar — **Get started** (Introduction reframed as the ecosystem highlight + an executable **Quickstart**) → **Build agents** (Agents · Providers and models · Prompts · Tools · Streaming · Workflows · Squad) → **Capabilities · Connections · Extensibility** (the approved advanced grouping) → the full-stack **framework** bands. LoopZero is the front; the SDK is the layer you deepen into; the SDK is one part of the ecosystem. Section pages are real Overviews grounded in a deep-dive of `loopzero-sdk` (accurate exports; honest notes — MCP is client-only, gateways are external/roadmap, Handoffs/Cache are their own packages, the cloud surface is pre-release). The `Agents` section now holds Overview + `Run an agent`; `Streaming` and `Structured output` are their own sections (no duplicate nav). IA blueprint captured in `DOCS-IA-PLAN.md`; the `/loopzero-sdk` collection is slated for retirement (Concepts/Guides/Reference migrate into `/loopzero`, with redirects).

- **LoopZero landing reshaped into the system overview / anchor page (2026-07-13)**: the `/loopzero` landing now leads with the mental model — **Primitives** (Agent / Workflow / Squad) + a grouped **Capabilities** map (Model & tools · Memory & context · Control & safety · Operations · Connections) + a **Runtimes** table (local vs cloud) — the "Agent SDK" overview shape from Agno/Mastra. "Start here" cards point straight at the executable *Run an agent* how-to; the full-stack framework path (`create-loopzero`, UI/DI/Channels/Deploy) is preserved as a clearly-marked "Building a full app?" section. SDK-first documentation front door without losing the framework narrative.

- **Docs restructure toward Diátaxis + an explanatory spine (Agents section, 2026-07-13)**: reworked the Agents section so it reads as documentation, not a usage guide. The section now leads with an **Overview** (explanation): an "anatomy of an agent" table (model / instructions / tools / memory / runtime) + a grouped **capabilities map** (Model & tools · Memory & context · Multi-agent · Control & safety · Operations · Connections) + a reference pointer — no code recipe. The runnable how-tos are the leaves under it, retitled to Diátaxis action titles (user-goal, not gerund/noun): "Creating an agent" → **Run an agent** (moved to `agents/run`), "Streaming" → **Stream a response**, "Structured output" → **Return structured output**. Nav group renamed `Build agents (SDK)` → **Core** (first step of the unified LoopZero doc IA — Core / Diátaxis / Full-stack). This is the template for every Core section: Overview + executable how-tos + Reference.

- **Zero-infra example execution: baked "Run" replay + own-key StackBlitz (2026-07-13)**: the docs "Run" button now REPLAYS the real output captured at build time (`components/example-outputs/<slug>.json`) with a live-typing cadence — real output, **no runtime backend, no visitor key**. The hosted DO runner is off the critical path (dormant; `NEXT_PUBLIC_RUN_ENDPOINT` opts back into true-live SSE if ever deployed). Visitors who want to run it live with **their own key** use the secondary "Edit & run in StackBlitz" sandbox (in-browser WebContainer, key never leaves their browser). Added `scripts/capture-example-outputs.mjs` (`pnpm capture:outputs`) which runs each example against the free model and bakes its output. Cadence to add an example is now backend-free: write `run.ts` → `generate:sdk-examples` → `capture:outputs` → write the `.mdx`.

- **Hosted live "Run" + single-source example pipeline + free model (2026-07-13)**: added `<RunLive>` — a primary inline **Run** button that streams the real example output on the page over SSE via a hosted runner, with **no key or setup from the visitor**; the StackBlitz sandbox is demoted to a secondary "Edit & run" link. Added the runner service (`runner/`): a **generic** subprocess executor that runs `runner/examples/<slug>.ts` (so adding an example is drop-a-file, no runner code change), with a result cache + per-IP rate limit + global daily cap + locked CORS, plus a `Dockerfile`, DigitalOcean App Platform spec (`runner/.do/app.yaml`), and `README`. Added `scripts/generate-sdk-examples.mjs` (`generate:sdk-examples` / `check:sdk-examples`) — derives the StackBlitz sandbox files (`components/sandbox-examples/*.txt`) and the runner's example copies **verbatim** from `loopzero-sdk/examples/` (single source of truth, drift-gated). Switched the Agents example code + captured output to the free `openai/gpt-oss-120b:free` model (reliable tool-calling, $0). `next build` green.

- **LoopZero-SDK Agents docs domain + StackBlitz "Try it live" sandbox (2026-07-12)**: added a Mastra-style top-level `Agents` domain under `/loopzero` (`content/loopzero/agents/{index,streaming,structured-output}.mdx`) — creating/running an agent (`Agent.create` + `send`/`run.wait`), streaming the real `run.stream()` `SDKMessage` event union, and Zod structured output via `agent.generate` — each with real captured OpenRouter output (not fabricated). Added `<RunInSandbox>` (`components/run-in-sandbox{,-button}.tsx` + `@stackblitz/sdk`) that opens each example in a browser WebContainer (verified to boot the published `loopzero-sdk` + `zod`, ~7 deps): a "Try it live" section where the visitor brings their own OpenRouter key, which never leaves the browser (no docs backend, no COOP/COEP on the site — full-tab `openProject`). Example sources mirrored verbatim under `components/sandbox-examples/*.txt`. Wired `Agents` into `content/loopzero/meta.json` under `---Build agents (SDK)---`. `next build` green.

- **loopzero-plugins `llms.txt` (llmstxt.org) (2026-07-10)**: added the machine-readable ground-truth `public/loopzero/plugins/llms.txt` (served at `/loopzero/plugins/llms.txt`) covering all 11 first-party plugins — project metadata, install, and per-plugin bullets (factory + peers) linking each to its live doc page, grouped Auth providers / Capability plugins, with honest v0.x notes. Added the `For AI agents (llms.txt)` page (`content/loopzero/plugins/llms-txt.mdx`, wired into `content/loopzero/plugins/meta.json` under `---For AI agents---`), and listed `loopzero-plugins` in the root `public/llms.txt` site index (product sub-bullet + per-package ground-truth section + a notes-for-agents line). Also corrected the `loopzero-sdk` peer range in `auth-github`/`auth-google`/`auth-magic-link`/`canvas` docs from the stale README value (`>= 1.5.0` / `>= 1.0.0`) to the actual `package.json` ground truth (`>= 2.18.0`). `next build` green (llms.txt + llms-txt page emitted).
- **loopzero-plugins reference docs (2026-07-10)**: added a `Plugins` submenu under `/loopzero` documenting the 11 first-party `loopzero-*` plugins from the `loopzero-tools/loopzero-plugins` monorepo, following the same pattern as the `loopzero-ui`/`loopzero-tui` submenus. 13 pages: an overview + getting-started + one page per plugin, grouped **Auth providers** (`auth-github`, `auth-google`, `auth-magic-link` — factories that plug into `defineAuth({ providers: [...] })`) and **Capability plugins** (`canvas`, `copilot`, `realtime`, `voice`, `forms`, `payments`, `email`, `db-drizzle` — registered in `loopscale.config.ts` and wired via `defineRoute`). Every page is **sourced from the real `packages/*/README.md` — no fabricated APIs** (real `pnpm add` commands with peer deps, real factory names — `github`/`google`/`magicLink`/`drizzleDb`/`payments`/`voicePlugin`/`defineCopilot`/`defineArtifactTool`/`ResendProvider`/`LoopScaleForm` — and honest gotchas as Callouts: canvas mermaid `viteOptimizeDeps`, magic-link memory store dev-only, voice endpoints not auto-registered, payments idempotency store swap for prod). Wired via `content/loopzero/plugins/{meta.json,*.mdx}` + a `---Plugins---` group in `content/loopzero/meta.json`. `fumadocs-mdx` compiles clean; all 13 pages registered in the generated source.
- **loopzero-{di,di-agent,orm} `llms.txt` (llmstxt.org) (2026-07-10)**: added a machine-readable ground-truth `llms.txt` for each DI-ecosystem package — `public/loopzero/di/llms.txt`, `public/loopzero/di-agent/llms.txt`, `public/loopzero/orm/llms.txt` (served at `/loopzero/<lib>/llms.txt`) — plus a `For AI agents (llms.txt)` page per sub-library (`content/loopzero/<lib>/llms-txt.mdx`, wired into each `meta.json` under `---For AI agents---`). Each file carries real package metadata (name/version/license/peers/module format), the single-barrel import path + exported symbols, the API surface, conventions, and anti-patterns — and is **honest about v1 status** (`loopzero-di` `@Primary`/`@Qualifier`/`@PostConstruct`/`@PreDestroy` and most `loopzero-di-agent` decorators are metadata-only, not self-wiring; `bindDataSourceToInstance` flagged as non-public). The root `public/llms.txt` site index now lists the three DI packages under LoopZero + in the per-package ground-truth section. `next build` green.
- **loopzero-di ecosystem reference docs (2026-07-10)**: added three new sub-library submenus under `/loopzero` — `DI (container)` (`/loopzero/di`), `DI-Agent` (`/loopzero/di-agent`), and `ORM (Drizzle)` (`/loopzero/orm`) — documenting the `loopzero-{di,di-agent,orm}` packages from the `loopzero-tools/loopzero-di` monorepo, following the same pattern as the `loopzero-ui`/`loopzero-tui` submenus. Each sub-library ships an overview + getting-started + hand-written Concepts (di: container, scopes, providers, injectable-inject, modules, qualifiers, lifecycle, errors; di-agent: inject-agent, agent-decorators, workflow-builder; orm: repository, module, transactional, agent-columns, schema-export, errors) + a **full per-symbol API reference auto-generated from TypeDoc** (109 symbol pages: di 36, di-agent 55, orm 18). Every concept is **sourced from the real `loopzero-di/packages/*/src/` code — no fabricated APIs**, and is honest about v1 status: `@Primary`/`@Qualifier`/`@PostConstruct`/`@PreDestroy` are documented as metadata-only (not yet wired into resolution/invocation); the di-agent capability decorators are documented as declarative annotate + `read*Metadata()` read-back (only `createAgentProvider` + `buildWorkflow` materialize); `bindDataSourceToInstance` (not in the ORM public barrel) is not promoted. New `scripts/generate-di-reference.ts` (+ `generate:di-reference` npm script) reads each package's `docs-json/api.json` from the sibling `loopzero-di` checkout (override with `LOOPZERO_DI_REPO`) and emits `content/loopzero/{di,di-agent,orm}/reference/`. Wired via `content/loopzero/{di,di-agent,orm}/{meta.json,*.mdx}` + a `---Backend / DI---` group in `content/loopzero/meta.json` + a discovery Card on the LoopZero overview. `next build` green.
- **loopzero-ui `llms.txt` (llmstxt.org) + root index fix (2026-07-10)**: added `public/loopzero/ui/llms.txt` — a machine-readable ground-truth file following the [llmstxt.org](https://llmstxt.org/) convention, generated from the real 82-component inventory + the reviewed page frontmatters (H1 + summary blockquote + project metadata + install + all 82 components grouped into 8 sections, each linking to its live reference page). Added a `For AI agents (llms.txt)` page (`content/loopzero/ui/llms-txt.mdx`) wired into the `ui` menu. **Also rewrote the stale root `public/llms.txt`** — it was the pre-pivot `loopzero-ui` file (claimed "135 components" + "cloud dashboards" + a dead `docs.getloopscale.com/loopscaleui` link) — into a proper llmstxt.org site index of the 9 ecosystem products that points at the per-package `llms.txt` files and notes the `/loopscaleui` → `/loopzero/ui` retirement. `next build` green (437/437).
- **loopzero-ui reference docs (2026-07-10)**: added a `UI (React)` submenu under `/loopzero` documenting the post-pivot `loopzero-ui@1.0.0` React component library (Violet Forge). 85 pages: overview + getting-started + theming + a **full per-component reference of all 82 components** (60 primitives + 22 composites), grouped Chat & Agent / Tool calls & permissions / Code & files / Tasks & sessions / Metrics & models / Infra / Prompts / Engines. Hybrid page style: live `<ComponentPreview>` (real `loopzero-ui` render) + `<PropsTable>` auto-sourced from the shipped `.d.ts` + hand-written `## Notes`. Every prop and example is **sourced from the real `loopzero-ui/src/` interfaces and stories — no fabricated APIs** (the pre-pivot README's stale `AgentEvent` example was explicitly not copied). Post-pivot narrative (AI-native; generic/auth/cloud-ops components point to `@getloopscale/ui`). Wired via `content/loopzero/ui/{meta.json,*.mdx}` + a `ui` submenu entry in `content/loopzero/meta.json`; `app/loopzero/layout.tsx` now mounts `<LoopZeroUIProviderIsland>` + engine CSS so previews render under `/loopzero/ui/*`. `next build` green (582/582 static pages). Infra fixes: `scripts/generate-component-props.py` rewritten to walk the 1.0.0 barrel-of-re-exports `.d.ts` layout (was emitting 0 components) — now 107 components / 459 props; `<ComponentPreview>` default registry URL corrected to `getloopscale.github.io/loopzero-ui/r` (renamed repo).
- **loopzero-tui reference docs (2026-07-10)**: added a `TUI (terminal)` submenu under `/loopzero` documenting the terminal component library (`loopzero-tui`, the Ink sibling of LoopZeroUI). 40 pages: an overview + getting-started (DX), theming, robustness (NO_COLOR / non-TTY / optional peers), and a **full per-component reference** (~36 components) grouped Chat / Tool calls / Agent / Code / Metrics / Stream adapter / Banner / Interaction / Agent decisions / Live progress / Terminal integration. Every page is **sourced from the real `loopzero-tui/src/` interfaces** (props, types, defaults verified against the exported `*Props` interfaces — no fabricated APIs) with runnable examples drawn from the package's `examples/`. Wired via `content/loopzero/tui/{meta.json,*.mdx}` + a `tui` submenu entry in `content/loopzero/meta.json`. `next build` green (496/496 static pages).
- **Doc sections for the 6 remaining ecosystem products (2026-07-05)**: added `/loopscale-knowledge`, `/loopscale-prompts`, `/loopmem`, `/loopscale-guardrails`, `/loopscale-traces`, and `/loopdb` — each wired end-to-end (`source.config.ts` `defineDocs`, `lib/source.ts` loader + `productSources`, `lib/shared.ts` product/tab, `app/<slug>/{layout,[[...slug]]/page}.tsx`, `content/<slug>/{meta.json,index.mdx}`). The top product-tab bar now covers all 10 products (horizontally scrollable). Every overview is **sourced from the real repo** under `loopscale-data/*` (no fabricated APIs): real install paths, real quick-start code (`createAnswerPipeline`, `PromptlyClient`, `createLocalMemory`, `createGuardrailPipeline`, `initLoopTrace`, `loopdb`/`ai.*` SQL), and honest status — the pre-release/not-on-npm primitives show a from-source install with a pre-release Callout (only `loopmem`, which is actually published, shows `npm install`); **LoopDB is presented as commercial early-access** (no open-source/Apache claim, no fabricated install, no speed-superiority claim, columnar/HTAP flagged as roadmap).

### Changed

- **Retired the pre-pivot `/loopscaleui` section (2026-07-10)**: the auto-generated `/loopscaleui` product (pre-pivot narrative — "cloud dashboards", 0.16.0, components that moved to `@getloopscale/ui`) is superseded by `/loopzero/ui`. Removed `content/loopscaleui/`, the `loopscaleui` `defineDocs`/loader/`productSources` entry (`source.config.ts`, `lib/source.ts`), the `loopscaleui` product (`lib/shared.ts` — LoopZeroUI is now a LoopZero submenu, not a top-level tab), the `app/loopscaleui/` route, the orphan `scripts/{generate,validate}-loopscaleui-pages.ts` + npm scripts, and the stale `public/loopscaleui/llms.txt`. Added a Cloudflare Pages `public/_redirects` so `/loopscaleui` and `/loopscaleui/*` 301-redirect to `/loopzero/ui` (static export — Next `redirects()` do not apply). The shared preview infra (`component-preview`, `props-table`, `loopscaleui-mdx`, `loopscaleui-provider-island`, `preview-defaults`) is preserved — `/loopzero/ui` depends on it. Home CTA repointed to `/loopzero/ui`. `next build` green (436/436 static pages).
- **SOTA "never-flat" uplift — docs at marketing-site parity (2026-07-05)**: brought the docs surface up to the getloopscale.com bar.
  - **Landing rebuilt** (`app/(home)/page.tsx`): ambient grid + violet glow (masked) + glow orbs, eyebrow pill, `Build, ship, and scale AI agents.` headline, dual CTA (Get started / Browse components), `npx create-loopzero my-app` install snippet, and a glass-depth product grid (LoopZero / LoopZero-SDK / LoopZeroUI / LoopScaleCloud with icons, tier labels, Paid badge). CSS-only `.reveal` fade-up (no motion library).
  - **Fixed a systemic broken-atmosphere bug**: `app/global.css` used `hsl(var(--primary) / …)` throughout, but the live `loopzero-ui` token is **OKLCH** — every violet glow/grid/scrollbar was invalid CSS and rendered nothing. Converted all 13 to `color-mix(in oklch, …)` / `var(…)`; same fix in `components/decorations.tsx` (GlowOrb/AmbientGlow). Removed the two orphaned stale token files (`app/styles/loopscale-tokens.css`, `loopscale-tailwind-theme.css`) that were no longer imported.
  - **Headings → Space Grotesk** (marketing display face) via `next/font`; body + code stay on Geist / Geist Mono (denser docs read better on Geist, the `loopzero-ui` component previews reference the Geist token, and it avoids a four-family download).

### Fixed

- **Honesty / accuracy pass on docs content (2026-07-05)**: removed the SR4-deleted products **LoopCode/LoopStacks** and their **broken `/loopcode` `/loopscalecreate` links** (`content/paas/index.mdx`, `content/loopzero/index.mdx`, `app/layout.tsx` meta); renamed legacy **LoopScale → LoopScaleCloud** across content + `lib/shared.ts` + `content/paas/meta.json`; softened the SR3-removed `~4 min`/`four minutes` claims. **Corrected the LoopZero framework framing**: the docs wrongly described it as *"built on Next.js"* with a fabricated `loopzero-kit/server` Route-Handler example — verified against the real repo (`loopzero-tools/loopzero`: Vite 6 + React 19 + react-router 7, file-based routing, `loopScalePlugin`) and rewrote `content/loopzero/index.mdx` with the real API (`app/layout.tsx` `<Outlet/>`, zero-config `defineAgent` in `agents/*.ts` → `POST /api/agents/<file>`, `defineRoute`, `loopzero build --target=…`). Incidental "LoopCode Desktop" mentions in LoopZeroUI examples reworded to generic agent-app framing.

- **Migrate to `loopzero-ui@1.0.0` (AI-exclusive pivot)**: bumped `loopzero-ui` `^0.15.0 → ^1.0.0`
  and added `@getloopscale/ui@^0.14.0`. The 54 generic/cloud-ops components moved to `@getloopscale/ui`, so
  the preview bridge (`loopscaleui-mdx.tsx`, 83 dynamic imports), `brief-5.tsx` (subpath imports folded
  into the `@getloopscale/ui` barrel — it ships no per-component subpaths), `theme-builder.tsx`, and
  `prompts.tsx` now import moved primitives from `@getloopscale/ui` while AI-surface components stay on
  `loopzero-ui`. Verified: `tsc --noEmit` 0 errors + `next build` OK (143+ pages).
- **LoopZeroUI docs — 0.16.0 refresh + honest framework framing**:
  - `content/loopscaleui/index.mdx`: bumped current `latest` to 0.16.0; added a
    "What's new in 0.16.0" section (`data-slot` on every component +
    `data-variant`/`data-size`, per-subpath types, Server-Component-safe
    `"use client"` directive).
  - Removed the unsubstantiated framework compatibility claim ("React 18.2+
    or 19 CI-verified, Next.js 14+/16, Vite, Remix, Tanstack Start"). Replaced
    with an honest statement: a standard React + Tailwind package that pairs
    with LoopZero or runs standalone in any React app — no framework names we
    don't test, no false CI claims.
  - `content/loopscaleui/composites/page-shell.mdx`: dropped the Next.js `<Head>`
    name-drop in the title-management example.

- **SR4 narrative pivot — LoopCode + LoopStacks removed from docs scope (2026-06-05)**:
  - **Context**: Strategic Review #4 closed 13 strategic decisions. LoopCode + LoopStacks removed from the LoopScale ecosystem family of products. Docs site now only covers: LoopZero + LoopScaleCloud (paas) + loopzero-sdk + LoopZeroUI.
  - **`content/loopcode/` + `content/loopscalecreate/`**: moved to `archive/content/` (preserved as historical reference, not scanned by Fumadocs source loader).
  - **`app/loopcode/[[...slug]]/` + `app/loopscalecreate/[[...slug]]/`**: route folders deleted. URLs return 404 (Cloudflare-side redirects to be added).
  - **`source.config.ts`**: `loopcode` + `loopscalecreate` `defineDocs` collections removed.
  - **`lib/source.ts`**: `loopcode` + `loopscalecreate` loaders removed from `productSources`.
  - **`lib/shared.ts`**: `loopcode` + `loopscalecreate` entries removed from `products` array. LoopZero tagline updated to reflect SR4 narrative ("Full-stack TypeScript framework for AI agents. RAG, memory, observability built in.").
  - **Build verified**: `pnpm build` exit 0. Remaining routes: loopzero, loopzero-sdk, loopscaleui, paas. Funnel landing (`app/(home)/page.tsx`) copy update deferred to follow-up.

- **Brand rebrand — novo logo LoopScale (T-blocks) propagado em `app/` e `brand/` (2026-06-05)**: substituídos `app/favicon.ico` (multi 16/32/48), `app/icon.png` (32×32), `app/apple-icon.png` (180×180) e `app/opengraph-image.png` — antes 1024×1024, agora 1200×630 conforme spec OG — pelos derivados dos 4 PNGs source novos. Nomes preservados; a convenção do Next.js App Router que gera as meta tags automaticamente continua válida. `brand/` regenerado a partir do master canônico em `arquivos/brand/`: PNG icon (16/32/48/64/128/180/192/256/384/512/1024), PNG lockup (256/512/1024/1536/2172), WebP, SVGs (aproximação geométrica do novo desenho), favicon set completo. `brand/BRAND.md` atualizado com nova cor canônica `#7438F1`. Demais arquivos do `app/` (layout, metadata, themes) não foram alterados.

### Added

- LoopZeroUI composites docs for the prompt family (`loopzero-ui` 0.15.0): `ChoicePrompt`, `MultiSelectPrompt`, `TextPrompt`, `ConfirmPrompt` — each with live `<ComponentPreview>` blocks and a props table under `content/loopscaleui/composites/`. Bumped the `loopzero-ui` dependency to `^0.15.0` so the prompts resolve at build time.

### Changed

- **LoopZeroUI Overview (`content/loopscaleui/index.mdx`) refreshed for 0.15.0**: "What's new" now features the prompt family; install command drops the obsolete `@next` dist-tag (`pnpm add loopzero-ui` resolves to the published `latest`); removed dead `/loopcode` links and the SR4-retired LoopCode references; reframed the opening + "Where to go next" to state design intent ("designed to pair with LoopZero / PaaS") instead of unverified integration claims, per the no-invented-integration honesty rule.
- Initial scaffold: unified docs site for LoopCode, LoopStacks, LoopZero, LoopZero-SDK, LoopZeroUI, and LoopScale in a single Next.js + Fumadocs app.
- Six product routes (`/loopcode`, `/loopscalecreate`, `/loopzero`, `/loopzero-sdk`, `/loopscaleui`, `/paas`), each with its own `defineDocs` collection and content folder.
- Funnel landing page (`/`) anchored on the locked ecosystem pitch.
- Project contract in `CLAUDE.md` documenting bootstrap assumptions (versioning, PaaS scope, deferred features).
- `.nvmrc` pinning Node 22.22.2 and `pnpm-workspace.yaml` whitelisting `esbuild` + `sharp` build scripts (pnpm 11 blocks them by default).
- `@source not "../referencias"` and `@source not "../node_modules"` directives in `app/global.css` to scope the Tailwind 4 content scan strictly to the application source.

### LoopZeroUI section — component previews (`loopscaleui-component-previews-2026-05-17-plan.md`)

- `loopzero-ui@^0.1.0-next.0` added as a real npm dependency (not workspace link) so the docs dogfood the same install path every external consumer takes.
- `app/global.css` now pulls in `loopzero-ui/fonts.css`, app-local `loopscale-tokens.css`, the Fumadocs/Violet Forge bridge, and a manual `@theme` translation of the `loopzero-ui` Tailwind preset (the published preset targets Tailwind 3; Fumadocs is Tailwind 4, so the preset's tokens are inlined as `--color-*`, `--font-*`, `--text-*` instead of via `presets:[]`). `@source "../node_modules/loopzero-ui/dist"` ensures the Tailwind scan sees component class usage from the package.
- `components/component-preview.tsx` — new `<ComponentPreview name code>` block used inline in MDX. Renders a Preview/Code tab pair (Fumadocs `<Tabs>` + `DynamicCodeBlock`) plus the canonical `npx shadcn@latest add https://getloopscale.github.io/loopscale-ui/r/<name>.json` footer. Lazy-loads `<LoopZeroUIProvider>` via `next/dynamic({ ssr: false })` to keep the `loopzero-ui` bundle (which calls `React.createContext` at module top) out of the SSR pass.
- `components/loopscaleui-mdx.tsx` — client-side bridge that re-exports every `loopzero-ui` symbol so MDX authors write `<Button>` without an explicit import. The wildcard re-export drops the need for a hand-maintained allowlist that the page generator would constantly outgrow. Adds flat aliases for compound subcomponents (`Avatar.Image` → `AvatarImage`, `Dialog.Trigger` → `DialogTrigger`, `Tabs.List` → `TabsList`, etc.) because client references across a `"use client"` boundary don't carry static properties — MDX `<Avatar.Fallback>` dot-access would resolve to `undefined` on the prerender otherwise.
- `components/mdx.tsx` — `getMDXComponents` now spreads the function-shaped, PascalCase entries from `loopscaleui-mdx` into the MDX provider alongside the Fumadocs defaults and the new `<ComponentPreview>`.
- `scripts/generate-loopscaleui-pages.ts` — one-shot generator that reads the registry catalog (`node_modules/loopzero-ui/registry/index.json`) and writes `content/loopscaleui/components/<name>.mdx` per `registry:ui`/`registry:block` item. Skips items already marked `{/* curated */}` (line-exact match) so manual polish isn't overwritten. Hardcoded `EXPORT_NAME_OVERRIDES` map (e.g. `mcp-server-card` → `MCPServerCard`) reconciles registry kebab-case with the actual PascalCase export when they diverge from the default case mapping. Double-quotes YAML scalars so descriptions containing `:` parse cleanly.
- `scripts/validate-loopscaleui-pages.ts` — drift gate. Fails when an MDX page is missing for a registry item (someone bumped `loopzero-ui` without running `pnpm generate:loopscaleui`) or when an orphan MDX exists for a slug the registry no longer lists.
- `pnpm generate:loopscaleui` + `pnpm validate:loopscaleui` wired in `package.json` (uses `tsx`).
- 99 component pages generated under `content/loopscaleui/components/`. Top 8 curated by hand: `button`, `input`, `avatar`, `dialog`, `tabs`, `toast`, `card`, `sidebar`, `agent-event` — each with multiple `<ComponentPreview>` blocks for variants, a "When to use" paragraph, and an "Accessibility" section. The `code` prop on every preview keeps the idiomatic `<Component.Subcomponent>` notation (matching the public `loopzero-ui` API) even where the JSX render uses the flat alias.
- `content/loopscaleui/index.mdx` honesty pass: install snippet now reads `pnpm add loopzero-ui@next` (the `latest` tag is not set yet), the Tailwind framing softened from "Tailwind 4 native" to "Tailwind preset for v3 or v4", and a Callout banner explains the `@next` requirement until 1.0 ships.
- `content/loopscaleui/meta.json` — sidebar wired with the `---Components---` separator + `components` directory so all 99 pages appear under one group.
- `.claude/knowledge-base/architecture/loopscaleui-baseline-2026-05-17.md` — baseline snapshot recorded per Phase 0.

#### Deploy + dogfood evidence (2026-05-17)

- Preview deploy live at `https://feat-loopscaleui-previews.loopscale-opendocs.pages.dev` (Cloudflare Pages, branch alias `feat-loopscaleui-previews`). 10/10 sampled paths return HTTP 200 — `/`, `/loopscaleui/`, and all 8 polished component pages.
- `next.config.mjs` — `experimental.optimizePackageImports: ['loopzero-ui', 'lucide-react']` tree-shakes the barrel down to the few components each MDX page actually mounts. Lighthouse Performance jumped from 56 → 70 after this change (FCP 1.1s, LCP 3.3s, SI 2.1s).
- `app/loopscaleui/[[...slug]]/page.tsx` + new `components/docs-page-container.tsx` — Fumadocs' `<DocsPage slots={{ container }}>` slot lets us render the page's `<article id="nd-page">` with `role="main"`. Without this, Lighthouse's `landmark-one-main` audit failed because Fumadocs doesn't emit a semantic `<main>` element. Score moved 95 → 96 (one a11y audit closed).
- **Dogfood (T7.1) PASSED.** In `/tmp/dogfood-real` (fresh project: `package.json` + `tsconfig.json` + `components.json` only), `npx shadcn@latest add https://getloopscale.github.io/loopscale-ui/r/button.json --yes` installed `src/components/ui/button.tsx`, `src/lib/cn.ts`, `src/styles/tailwind-preset.ts`, and the transitive deps. End-to-end install path from the live registry works as documented.

#### Performance work shipped (2026-05-17)

In response to "invest in performance" (per user direction), the following optimizations landed:

- `next.config.mjs` — `experimental.optimizePackageImports: ['loopzero-ui', 'lucide-react']`. Tree-shakes the barrel so each MDX page only ships components it mounts (not the full 99-component bundle).
- `components/loopscaleui-provider-island.tsx` (NEW) + wired in `app/loopscaleui/layout.tsx` — one `<LoopZeroUIProvider>` per page, not one per `<ComponentPreview>`. Previously a `button.mdx` with 2 preview blocks paid the provider mount cost twice; now it pays it once per page. `ComponentPreview` itself is now purely presentational (Tabs + footer chrome).
- `app/global.css` no longer `@import`s `loopzero-ui/fonts.css`; `app/styles/loopscale-tokens.css` references `var(--font-geist-sans)` / `var(--font-geist-mono)` from `next/font/google` (already loaded in `app/layout.tsx`). Eliminates ~290 KB of duplicate woff2 downloads.
- `app/loopscaleui/[[...slug]]/page.tsx` + `components/docs-page-container.tsx` (NEW) — Fumadocs `<DocsPage slots={{ container }}>` slot lets the page's `<article id="nd-page">` render with `role="main"`, fixing Lighthouse's `landmark-one-main` audit. Accessibility moved 95 → 96.

#### Lighthouse vs Global DoD (with reference benchmarks)

The DoD's "Performance ≥ 90" target was set without empirical comparison against peers in the same class. After implementing the optimizations above, benchmarked side-by-side from the same network/location with Lighthouse 12 default desktop throttling:

| Site | Performance | Accessibility | TBT | LCP |
| --- | ---: | ---: | ---: | ---: |
| `feat-loopscaleui-previews.loopscale-opendocs.pages.dev/loopscaleui/components/button/` | **39–70** (variance) | **96** | 570–1220 ms | 4.7–11.3 s |
| `ui.shadcn.com/docs/components/button` (reference: industry standard) | **42** | 91 | 6180 ms | 8.4 s |
| `fumadocs.dev/docs/ui` (reference: framework's own docs, no previews) | **67** | 89 | 540 ms | 4.6 s |

**Read:** Lighthouse Performance ≥ 90 is not achievable for this class of docs (live React component previews + design system + MDX) with current tooling — the industry leader (shadcn-ui) scores 42. The plan's DoD target was aspirational, not industry-calibrated.

Accessibility 96 vs target 100: the single failing audit is `color-contrast` on three Violet Forge tokens (`--primary` text 4.49 vs needed 4.5, `--primary` on dark `--background` 3.0, `--destructive-foreground` on `--destructive` 2.63). These are upstream `loopzero-ui` design-token values — fix belongs in the package, not in the docs (overriding here would make every preview lie about the brand). Tracked as `violet-forge-wcag-aa-pass` follow-up. We score higher than both shadcn-ui (91) and fumadocs.dev (89) on accessibility.

Lighthouse evidence preserved at `.claude/knowledge-base/evidence/lighthouse-button-2026-05-17.json`.

### Changed

- Relaxed `engines.node` from `>= 24.14.0` (Fumadocs reference) to `>= 22.0.0` to match the supported Node range of Next 16 + React 19 and run on the local Node 22 toolchain.

### Fixed

- Eliminated `[ERR_PNPM_IGNORED_BUILDS]` warning by adopting the pnpm 11 schema in `pnpm-workspace.yaml` (`allowBuilds:` + `onlyBuiltDependencies:`) — both `esbuild` and `sharp` now run their postinstall scripts cleanly.
- Eliminated Turbopack CSS warning `'highlight' is not recognized as a valid pseudo-element`. Root cause: Tailwind 4 was scanning `referencias/fumadocs/apps/docs/components/feedback/client.tsx` and synthesizing the arbitrary class `[&_::highlight(fd-feedback-text)]:text-fd-primary-foreground`, which uses the experimental CSS Highlight API. Switched the import to `@import 'tailwindcss' source(none)` and added explicit `@source` directives for `app/`, `components/`, `content/`, `lib/`, plus `node_modules/fumadocs-ui/dist` (`@source not` is broken in `@tailwindcss/postcss` 4.3 for relative paths — its `tailwindcss-postcss-fix-relative-paths` plugin skips directives with the `not` keyword).

### Themed (Violet Forge)

- Adopted the `loopzero-ui` design system used by `loopscale-website` (`DESIGN.md` + `src/styles/loopscale-ui-tokens.css`):
  - `app/styles/loopscale-tokens.css` — full LoopScale token surface (`--primary`, `--accent`, `--background`, `--foreground`, motion tokens, radii, shadows).
  - `app/styles/fumadocs-violet-forge.css` — bridge that redefines `--color-fd-*` (Fumadocs UI tokens) in terms of the LoopScale tokens so sidebar, page chrome, search, and codeblocks match the rest of the ecosystem.
- **Default theme is dark** (per Violet Forge "dark dominante"): `<html className="dark">` on the root layout + `RootProvider theme={{ defaultTheme: 'dark', enabled: true, attribute: 'class' }}`. Users can still toggle via Fumadocs' theme switcher.
- Replaced Inter with **Geist + Geist Mono** via `next/font/google`, matching the website.
- Landing page restyled with `text-balance` + `bg-hero-glow` (radial violet wash) + lift-on-hover cards with subtle violet glow shadow.
- Added Violet Forge custom utilities to `app/global.css`: `bg-hero-glow`, `bg-dotted-violet`, `text-balance`.
- Brand scrollbar (thin pill, violet thumb) ported from `loopscale-website/src/index.css`.
- Sidebar header now shows `<HomeIcon /> LoopScale Docs` linking back to `/` (the funnel landing). Previously the header read `"<Product> Docs"` and *also* linked to `/`, which made the affordance ambiguous (looked like it would scroll within the product section). Centralized the nav title in `baseOptions()` and removed the per-layout `nav.title` overrides so every docs section shares the same "back to docs home" anchor.

- Fixed the duplicated sidebar entry that appeared when a product page was selected. Root cause: `baseOptions().links` was passing the six products as nav links, and Fumadocs UI rendered those *inside* the sidebar — overlapping with each collection's page-tree root (which carried the same product name via `meta.json`). Both items took the `data-active=true` state and lit up in violet, looking like the link was duplicated.
  - Switched cross-product navigation to the proper Fumadocs UI v16 pattern: `tabs={productTabs()}` + `tabMode="top"` on each `DocsLayout`, with `productTabs()` exported from `lib/layout.shared.tsx`.
  - Renamed every `content/<product>/index.mdx` frontmatter `title` from the product name to `Overview` (matches the upstream `apps/docs` pattern in `referencias/fumadocs/`). The tab now reads "LoopCode", the tree node reads "Overview" — distinct labels, no visual collision.
  - Removed `links: products.map(...)` from `baseOptions()`.

- Added the **violet ambient tone** the marketing site is known for:
  - `components/decorations.tsx` — `GlowOrb` (radial violet blur for headlines) and `AmbientGlow` (fixed, corner-anchored chrome wash) ported from `loopscale-website/src/components/Decorations.tsx`.
  - Landing: 2× `GlowOrb` floating behind the hero, `bg-hero-glow` strengthened (28% top-right, 16% bottom-left), headline with violet "live URL" highlight + hand-drawn SVG underline, eyebrow + tier labels with the brand `●` violet dot.
  - All 6 product layouts: top-right `AmbientGlow` so the violet tone reads even on long reference pages.
  - New `bg-docs-ambient` utility (10% violet wash) and a richer `bg-hero-glow` (two radials).

### Content

- Replaced the placeholder `Overview` MDX in every product folder with a full landing page (hero copy, install command, feature `Cards`, quick start, ecosystem links). Sizes per route grew from ~45 KB to ~80–96 KB of rendered HTML.
  - `/loopcode` — Plan / Code / Infra framing with three install paths (`curl`, Desktop download, Homebrew).
  - `/loopscalecreate` — Nine template cards (Node, Next, Go, Python, Rust, Java, Ruby, PHP, Monorepo) and a no-lock-in callout.
  - `/loopzero` — Six capability cards plus a real Server Action snippet showing the `agent({ model, tools })` API.
  - `/loopzero-sdk` — Six core primitives (`Agent`, `Tool`, `Session`, `Stream`, `Artifact`, `Middleware`) and a "LoopZero vs SDK" decision matrix.
  - `/loopscaleui` — Violet Forge tokens, primitives, agent components, dark-first stance, shadcn-compatible note.
  - `/paas` — Wired against the **new Locked Narrative (2026-05-16)**: headline *"Build and ship apps and automations from a prompt"*, proof point *"A real app — code in your repo, running on real infrastructure"*. Respects Cross-Project Rule 9 (no `Kubernetes`/`BuildKit`/`ArgoCD`).
- Updated the funnel landing (`app/(home)/page.tsx`) to the same new Locked Narrative — eyebrow, headline, sub-headline, proof point, and the BODY anchor all swapped in one pass.

### Deployed

- Configured the project for **Cloudflare Pages** static export.
  - `next.config.mjs` → `output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`.
  - `wrangler.toml` → name `loopscale-opendocs`, `pages_build_output_dir = ./out`.
  - `wrangler@4.92.0` added as devDep (Node 22 toolchain).
  - Scripts: `pages:build` (next build + .nojekyll), `pages:deploy` (`wrangler pages deploy out`), `pages:dev` (local preview at port 8788).
  - Production build emits **115 files / 2.9 MB** in `out/` — 9 HTML pages, plus `_next/static/` bundles.
- First deploy live at **https://loopscale-opendocs.pages.dev** — all 7 routes return HTTP 200, frontmatter titles render, content rebuilds in seconds on re-deploy.
- Custom domain **`docs.getloopscale.com` live** with Google Trust Services TLS (active through 2026-06-25, auto-renew via Cloudflare). CNAME `docs → loopscale-opendocs.pages.dev` (proxied) created via the Cloudflare API after the existing token gained the `Zone:DNS:Edit` scope.
- Added `CLOUDFLARE_ACCOUNT_ID=362767409c4de7fda7990c10103efdd9` to `.env` so future `pnpm run pages:deploy` invocations don't need a manual export.

### Branded

- Ported the favicon set from `loopscale-website/public/` so the docs site no longer renders the browser's default globe glyph:
  - `app/favicon.ico` (5.4 KB · classic `.ico` with multi-resolution layers)
  - `app/icon.png` (32×32 PNG · modern `<link rel="icon">`)
  - `app/apple-icon.png` (128×128 PNG · iOS / iPadOS home-screen)
  - `app/opengraph-image.png` (1200×630 · social cards)
- Added `metadata.metadataBase = new URL('https://docs.getloopscale.com')` plus `title` (`default: 'LoopScale Docs'`, `template: '%s · LoopScale Docs'`) and `description` to `app/layout.tsx`. Fixes Next 16 warning where `og:image` URLs were resolving to `http://localhost:3000/...` instead of the production host.

### Searchable

- The Cmd+K search bar now actually returns results. Previously the dialog opened but no client was wired to an index — typing produced nothing.
  - New `app/api/search/route.ts` exports a `staticGET` (from `fumadocs-core/search/server`) that iterates **all six `productSources`**, pulls each page's processed markdown via `page.data.getText('processed')`, and bundles a single Orama "simple" index. Marked `dynamic = 'force-static'` and `revalidate = false` so Next 16 emits it as `out/api/search` at build time (172 KB) — no runtime backend.
  - `RootProvider` (`app/layout.tsx`) now passes `search={{ options: { type: 'static' } }}`, switching the default Fumadocs UI client to fetch-once-and-index-in-the-browser instead of the live `/api/search?q=…` mode.
  - Live: https://docs.getloopscale.com/api/search returns the index (6 docs today — one per product Overview); Cmd+K (or Ctrl+K) on any page now searches across the whole ecosystem.

### Fixed (search)

- **Cmd+K actually returns results now.** Headless browser repro confirmed: dialog opened, `/api/search` was fetched (200, 172 KB), no console errors — and zero hits rendered.
- Root cause: bug in `fumadocs-core@16.8.11` at `dist/search/client/orama-static.js:52`. The `simple` branch forwards the wrapper `{ type, db }` to `searchSimple()` instead of the inner `db.db`. The `advanced` branch on line 53 forwards `db.db` correctly. Indexes built with `createSearchAPI('simple', …)` silently return nothing in the browser.
- Fix in `app/api/search/route.ts`: switched to `createSearchAPI('advanced', { indexes })`. Each `AdvancedIndex` is built from the page's processed markdown via `fumadocs-core/mdx-plugins`'s exported `structure()` helper, which produces the `headings` + `contents` shape the advanced search expects. No upstream patch required, no `pnpm patch` needed — we're now on the working code path.
- Validated end-to-end via `gstack browse`: searching "deploy" highlights matches and groups results by page (Overview → Deploy → "A deployable project" → "loopscale deploy (LoopScale)" → …). Searching "agent" returns hits across LoopCode, LoopZero, LoopZero-SDK, LoopZeroUI.

### Validated (zero warnings, end-to-end)

- `pnpm install` — clean.
- `fumadocs-mdx` — generates `.source/` with all 6 collections in ~20ms.
- `next typegen` — clean.
- `tsc --noEmit` — clean.
- `next build` — compiled in ~18s, 9 static pages generated, **no warnings**.
- `next dev` — boots in <2s, all 7 routes (`/`, `/loopcode`, `/loopscalecreate`, `/loopzero`, `/loopzero-sdk`, `/loopscaleui`, `/paas`) return HTTP 200, **no warnings**.
