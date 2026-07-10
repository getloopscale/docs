# ROADMAP — theo-opendocs

> Macro roadmap for the `@theokit/ui` (Violet Forge) reference-docs effort. Created
> 2026-07-10. Each milestone runs the full cycle (discover → plan → implement →
> review → release). A milestone is `[x]` only after its release PR merges to `main`
> and every Definition-of-Done bullet has recorded evidence.

## M1 — [x] `@theokit/ui` per-component reference under `/theokit/ui`

**Objective:** document the post-pivot `@theokit/ui@1.0.0` (82 AI-native components +
3 engines + theme system) as a `ui` submenu under `/theokit`, mirroring the `/theokit/tui`
pattern — hybrid pages (`<ComponentPreview>` live render + `<PropsTable>` auto-sourced from
the shipped `.d.ts` + hand-written `## Notes`). Zero fabricated APIs. AI-native narrative
(generic / cloud-ops components point to `@usetheo/ui`).

**Definition of done:**

- [x] Infra: `lib/component-props.json` regenerated against `@theokit/ui@1.0.0` (all `*Props` surfaces); `<PropsTable>` resolves for ≥ 81/82 components.
- [x] Infra: `app/theokit/layout.tsx` mounts `<TheoUIProviderIsland>` + the `@theokit/ui` CSS so `<ComponentPreview>` renders under `/theokit/ui/*`.
- [x] `content/theokit/ui/meta.json` — grouped menu (Getting started · Chat · Agent · Tool calls · Code · Metrics & models · Tasks · Infra · Prompts · Engines · Theming).
- [x] `ui` submenu wired into `content/theokit/meta.json`.
- [x] `content/theokit/ui/index.mdx` + `getting-started.mdx` + `theming.mdx` — post-pivot narrative, no emojis.
- [x] **82 component pages** — one `.mdx` per component (60 primitives + 22 composites), each: valid frontmatter, `<ComponentPreview>` + `<PropsTable>` + `## Notes`, props/examples sourced from the real `src/` interfaces & stories (no fabricated APIs).
- [x] `pnpm types:check` passes AND `next build` green — every new page rendered as a static page (0 build errors).
- [x] CHANGELOG `[Unreleased]` entry present.
- [x] Release PR `develop → main` merged; tag cut.

**Dependencies:** —

## M2 — [ ] Retire the pre-pivot `/theoui` section

**Objective:** remove the stale auto-generated `content/theoui/` (pre-pivot narrative:
"cloud dashboards", 0.16.0, components that moved to `@usetheo/ui`) now that `/theokit/ui`
is authoritative. Preserve the shared preview infra (`ComponentPreview`, `PropsTable`,
`TheoUIProviderIsland`). Redirect `/theoui/*` so existing links do not 404.

**Definition of done:**

- [ ] `content/theoui/` removed (or archived out of the build scan); `theoui` `defineDocs` + `lib/source.ts` loader + `productSources` entry + `app/theoui/` route removed.
- [ ] Shared preview infra kept and still used by `/theokit/ui`.
- [ ] `/theoui` and `/theoui/*` redirect to `/theokit/ui` (static-export-compatible) — no dead links.
- [ ] Navigation / product tabs / landing links updated (no `/theoui` reference remains except redirects).
- [ ] `pnpm types:check` + `next build` green.
- [ ] CHANGELOG `[Unreleased]` entry present.
- [ ] Release PR `develop → main` merged; tag cut.

**Dependencies:** M1 (the new section must be authoritative before the old one is retired).

## Reference material

| Peer | Path | Supports |
| --- | --- | --- |
| `/theokit/tui` docs | `content/theokit/tui/` | M1 page pattern (grouped meta, per-component `.mdx`, no-fabrication rule) |
| Vercel AI Elements | `.claude/knowledge-base/references/ai-elements/` | M1 (agent-surface doc conventions) |
| shadcn/ui | `.claude/knowledge-base/references/shadcn-ui/` | M1 (registry copy-paste framing) |
