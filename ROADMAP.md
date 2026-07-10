# ROADMAP — loopscale-opendocs

> Macro roadmap for the `loopzero-ui` (Violet Forge) reference-docs effort. Created
> 2026-07-10. Each milestone runs the full cycle (discover → plan → implement →
> review → release). A milestone is `[x]` only after its release PR merges to `main`
> and every Definition-of-Done bullet has recorded evidence.

## M1 — [ ] `loopzero-ui` per-component reference under `/loopzero/ui`

**Objective:** document the post-pivot `loopzero-ui@1.0.0` (82 AI-native components +
3 engines + theme system) as a `ui` submenu under `/loopzero`, mirroring the `/loopzero/tui`
pattern — hybrid pages (`<ComponentPreview>` live render + `<PropsTable>` auto-sourced from
the shipped `.d.ts` + hand-written `## Notes`). Zero fabricated APIs. AI-native narrative
(generic / cloud-ops components point to `@getloopscale/ui`).

**Definition of done:**

- [ ] Infra: `lib/component-props.json` regenerated against `loopzero-ui@1.0.0` (all `*Props` surfaces); `<PropsTable>` resolves for ≥ 81/82 components.
- [ ] Infra: `app/loopzero/layout.tsx` mounts `<LoopZeroUIProviderIsland>` + the `loopzero-ui` CSS so `<ComponentPreview>` renders under `/loopzero/ui/*`.
- [ ] `content/loopzero/ui/meta.json` — grouped menu (Getting started · Chat · Agent · Tool calls · Code · Metrics & models · Tasks · Infra · Prompts · Engines · Theming).
- [ ] `ui` submenu wired into `content/loopzero/meta.json`.
- [ ] `content/loopzero/ui/index.mdx` + `getting-started.mdx` + `theming.mdx` — post-pivot narrative, no emojis.
- [ ] **82 component pages** — one `.mdx` per component (60 primitives + 22 composites), each: valid frontmatter, `<ComponentPreview>` + `<PropsTable>` + `## Notes`, props/examples sourced from the real `src/` interfaces & stories (no fabricated APIs).
- [ ] `pnpm types:check` passes AND `next build` green — every new page rendered as a static page (0 build errors).
- [ ] CHANGELOG `[Unreleased]` entry present.
- [ ] Release PR `develop → main` merged; tag cut.

**Dependencies:** —

## M2 — [ ] Retire the pre-pivot `/loopscaleui` section

**Objective:** remove the stale auto-generated `content/loopscaleui/` (pre-pivot narrative:
"cloud dashboards", 0.16.0, components that moved to `@getloopscale/ui`) now that `/loopzero/ui`
is authoritative. Preserve the shared preview infra (`ComponentPreview`, `PropsTable`,
`LoopZeroUIProviderIsland`). Redirect `/loopscaleui/*` so existing links do not 404.

**Definition of done:**

- [ ] `content/loopscaleui/` removed (or archived out of the build scan); `loopscaleui` `defineDocs` + `lib/source.ts` loader + `productSources` entry + `app/loopscaleui/` route removed.
- [ ] Shared preview infra kept and still used by `/loopzero/ui`.
- [ ] `/loopscaleui` and `/loopscaleui/*` redirect to `/loopzero/ui` (static-export-compatible) — no dead links.
- [ ] Navigation / product tabs / landing links updated (no `/loopscaleui` reference remains except redirects).
- [ ] `pnpm types:check` + `next build` green.
- [ ] CHANGELOG `[Unreleased]` entry present.
- [ ] Release PR `develop → main` merged; tag cut.

**Dependencies:** M1 (the new section must be authoritative before the old one is retired).

## Reference material

| Peer | Path | Supports |
| --- | --- | --- |
| `/loopzero/tui` docs | `content/loopzero/tui/` | M1 page pattern (grouped meta, per-component `.mdx`, no-fabrication rule) |
| Vercel AI Elements | `.claude/knowledge-base/references/ai-elements/` | M1 (agent-surface doc conventions) |
| shadcn/ui | `.claude/knowledge-base/references/shadcn-ui/` | M1 (registry copy-paste framing) |
