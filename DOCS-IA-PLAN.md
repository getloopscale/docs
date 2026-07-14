# LoopZero docs — information architecture plan

Locked framing (2026-07-13):

- **LoopZero is the highlight.** The doc is branded and entered as *LoopZero*, the
  ecosystem for building AI agents in TypeScript. Not "LoopZero-SDK".
- **The reader deepens progressively:** enter through LoopZero → learn to *build
  agents* (the SDK core) → go into *advanced features* (Capabilities / Connections /
  Extensibility) → optionally the *full-stack framework* (UI / DI / …) → *ship*.
- **The SDK is one part of the ecosystem**, not the whole thing.
- **`/loopzero-sdk` is retired.** Its content migrates into `/loopzero` (Concepts,
  Guides, Reference) and the URLs 301-redirect. The collection, route, and product
  tab are removed.

## Reader journey → sidebar

```
Get started                     (arrive · orient · first win)
  Introduction                  what LoopZero is — the ecosystem map; where to start
  Quickstart                    install + run an agent in ~2 min (executable)
  Your first agent              guided tutorial

Build agents                    (deepen into the SDK — the core, learning order)
  Agents
  Providers and models
  Prompts
  Tools
  Streaming
  Workflows
  Squad

Capabilities                    (advanced SDK — APPROVED grouping)
  Memory · Sessions · Subagents · Handoffs · Structured output · Guardrails ·
  Permissions and security · Plugins and hooks · Schedules and tasks ·
  Evals and scorers · Budget and cache · Observability

Connections                     (APPROVED)
  MCP · Sandbox · Filesystem · ACP · Subscriptions · HTTP server adapters

Extensibility                   (APPROVED)
  Skills · Errors

Learn more                      (Diátaxis deep layers — migrated from /loopzero-sdk)
  Concepts                      explanations (← content/loopzero-sdk/concepts)
  Guides                        task recipes (← cookbook)
  Reference                     full API      (← content/loopzero-sdk/reference)

Component libraries             (the full-stack framework — APPROVED, as today)
  UI (React) · TUI (terminal)
Backend / DI
  DI (container) · DI-Agent · ORM (Drizzle)
Framework plugins
  Plugins
Gateways
  Gateways

Ship
  Deploy (local · self-host · Cloud/PaaS — cloud is pre-release)
```

## Page contract per section (the approved template)

Each **Build agents** / **Capabilities** / **Connections** section is:

1. **Overview** — explanation: what it is, its anatomy, a small capability table,
   and reference links. No code recipe. (Documentation, not a guide.)
2. **How-tos** — executable leaves with the **Run** button (baked real output,
   zero-infra) + **Edit & run in StackBlitz** (visitor's own key). Diátaxis action
   titles (`Run an agent`, not `Creating an agent`).
3. **Reference** pointer.

## Migration phases (verifiable steps)

1. **Reframe the top** — add *Get started* (Introduction reframed as the ecosystem
   highlight + Quickstart), rename *Foundations + Core primitives* → *Build agents*.
2. **Consolidate the flat 26** into the approved groups (merge Subagents+Handoffs
   into Multi-agent where it reads better; keep Capabilities/Connections/Extensibility).
3. **Migrate `/loopzero-sdk`** → `/loopzero`: `concepts → Concepts`, `cookbook →
   Guides`, `reference → Reference`. Fix internal links. Add `public/_redirects`
   `/loopzero-sdk/* → /loopzero/*`.
4. **Delete the `/loopzero-sdk` collection**: `source.config.ts`, `lib/source.ts`,
   `lib/shared.ts` (product tab), `app/loopzero-sdk/` route. Point the reference/
   cookbook generation scripts at `content/loopzero/*`.
5. **Fill how-tos** section by section in the zero-infra cadence (example → generate
   → capture → mdx), starting with *Build agents* (Tools has an example ready).

## Anti-goals

- No 26-item flat sidebar (unreadable — the mistake being corrected).
- No SDK-first branding — LoopZero is the front; the SDK is a layer you deepen into.
- No "coming soon" stubs presented as documentation.
