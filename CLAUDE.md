# CLAUDE.md — loopscale-opendocs

Contract for the **unified documentation site** of the getloopscale ecosystem. Read before touching anything in this directory.

This file extends the root [`../CLAUDE.md`](../CLAUDE.md). Root rules apply; this file adds project-specific layers.

---

## Live URLs

| Surface | URL | Notes |
|---|---|---|
| **Production** | **https://docs.getloopscale.com** | Custom domain on Cloudflare Pages. TLS by Google Trust Services, auto-renewed. |
| Pages alias | https://loopscale-opendocs.pages.dev | Stable per-project URL emitted by Cloudflare. |
| Per-deploy preview | `https://<hash>.loopscale-opendocs.pages.dev` | Every `wrangler pages deploy` returns a new immutable URL — useful for sharing a draft before promoting. |

Cloudflare Pages project: `loopscale-opendocs` (account `Adminloopscale.dev's Account`, id `362767409c4de7fda7990c10103efdd9`).

---

## Mission

`loopscale-opendocs` is the **single documentation surface** for the entire getloopscale ecosystem:

- `/loopcode`     — LoopCode (Plan / Code / Infra coding agent · CLI + Desktop)
- `/loopscalecreate`   — LoopStacks (`npm create loopscale@latest` scaffolding)
- `/loopzero`      — LoopZero (Next.js framework for Full-Stack AI Agents)
- `/loopzero-sdk`  — LoopZero-SDK (build-your-own-agent SDK)
- `/loopscaleui`       — LoopZeroUI (`@getloopscale/ui` React components · Violet Forge)
- `/paas`         — LoopScale (managed deploy runtime — the apex commercial product)

The landing page (`/`) is the **funnel anchor**, not a category index. It restates the locked ecosystem pitch ("LoopCode codes it. LoopZero shapes the app. LoopScale ships it.") and routes the developer through the customer journey.

---

## Stack

Bootstrapped from the official Fumadocs Next.js example (`referencias/fumadocs/examples/next/`). MIT-licensed (verified 2026-05-16).

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router) | Matches root rule 5 (TS-first OSS layer). Best-supported Fumadocs target. |
| Docs engine | Fumadocs `core` 16.8.x + `mdx` 15.x + `ui` 16.8.x | MIT, mature, multi-source via `loader()` API, Cloudflare-compatible (Shiki JS engine default since v16). |
| Styling | Tailwind 4 + `fumadocs-ui/css/preset` | Mirrors upstream example exactly. |
| Content | `fumadocs-mdx` (`defineDocs` per product) | One `source.config.ts`, six collections — each product team owns its `content/<product>/` folder without stepping on others. |
| Search | **Deferred** | Bootstrap ships without search; add Orama static or Mixedbread when content stabilizes. |
| i18n | **Deferred** | Bootstrap is English-only; add `fumadocs-core/i18n` when locales are committed. |
| Deploy target | **Cloudflare Workers via OpenNext (planned)** | Confirmed compatible per Fumadocs deploying guide; wiring deferred to deploy task. |

---

## Bootstrap Assumptions (2026-05-16)

These were defaulted during the initial scaffold. **Surface them on next review** — they are reversible but load-bearing.

1. **Versioning = "latest only"** for now. No version selector. When products mature past 1.0, revisit with subsection-based versioning (e.g., `/loopcode/v2/...`).
2. **PaaS docs in the same site** as OSS docs, with a visually distinct section header — reinforces the funnel narrative per root locked pitch.
3. **Documentation copy in English**, matching the rest of the monorepo (root README, `loopzero/README.md`, etc.). Aspirational voice for HERO/BODY layers per root voice rule; technical-direct for DEEP DIVE.
4. **No search/i18n/OG-dynamic at bootstrap** — YAGNI. Each can be added without refactor.
5. **No Cloudflare deploy wiring yet** — structure is compatible (Shiki JS engine, no `runtime: 'edge'`), but `wrangler.toml` and `@opennextjs/cloudflare` come in a follow-up deploy task.

---

## Directory Map

```
loopscale-opendocs/
├── app/
│   ├── (home)/                    # Funnel landing — public face of the ecosystem
│   ├── loopcode/[[...slug]]/      # Per-product catch-all
│   ├── loopscalecreate/[[...slug]]/
│   ├── loopzero/[[...slug]]/
│   ├── loopzero-sdk/[[...slug]]/
│   ├── loopscaleui/[[...slug]]/
│   └── paas/[[...slug]]/
├── components/mdx.tsx             # Default MDX components
├── content/
│   ├── loopcode/                  # Owned by LoopCode team
│   ├── loopscalecreate/                # Owned by LoopStacks team
│   ├── loopzero/                   # Owned by LoopZero team
│   ├── loopzero-sdk/               # Owned by LoopZero-SDK team
│   ├── loopscaleui/                    # Owned by LoopZeroUI team
│   └── paas/                      # Owned by LoopScale team
├── lib/
│   ├── shared.ts                  # App-wide constants (name, git config, product list)
│   ├── source.ts                  # One loader() per product
│   └── layout.shared.tsx          # baseOptions() helper
├── source.config.ts               # 6 defineDocs collections
├── next.config.mjs                # withMDX(...)
├── tsconfig.json                  # Aliases @/* and collections/*
└── referencias/fumadocs/          # Reference checkout (read-only, not part of build)
```

---

## How to Add Content

1. Each product's content lives under `content/<product>/`.
2. `meta.json` controls the sidebar (Fumadocs convention — see `referencias/fumadocs/apps/docs/content/docs/ui/meta.json` for a real example).
3. Pages are `.mdx` files; the `pageSchema` from `fumadocs-core/source/schema` validates frontmatter (`title`, `description`).
4. **Each product team owns its own folder** — do not edit cross-product content without coordination.

---

## Inviolable Rules (carried from root)

The root [`../CLAUDE.md`](../CLAUDE.md) and global `~/.claude/CLAUDE.md` apply unchanged. Particularly:

1. **95% confidence gate** before any non-trivial change.
2. **Cross-Project Rule 9 — PaaS abstraction**: `/paas` copy never mentions Kubernetes, BuildKit, ArgoCD, Cosign, Argo Rollouts. User-facing copy stays at the `loopscale deploy` / `live URL` / `rollback` layer. Technical internals live in `loopscale/CLAUDE.md`, not here.
3. **Voice scoping**: aspirational tone for landing copy and product HEROes; technical-direct for reference docs.
4. **No emojis** in code, MDX content, README, or this file unless explicitly requested.
5. **Don't reinvent the wheel** — use Fumadocs idioms exactly as upstream documents them. When in doubt, check `referencias/fumadocs/apps/docs/`.
6. **Changelog discipline** — every change updates `CHANGELOG.md` with a one-line entry under `[Unreleased]`.
7. **TDD** — when we add behavior (e.g., custom MDX components with logic, search adapters), tests come first.

---

## When This File Is Wrong

The code is authoritative. If this file says one thing and the code says another, the code wins. Update this file via PR with a one-line rationale. Bootstrap assumptions in the section above require an explicit decision to change — do not edit silently.
