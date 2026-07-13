# loopzero-docs-runner

The hosted **"Run"** endpoint behind the docs' _Try it live_ sections. It executes the
**fixed** `loopzero-sdk` examples server-side (the real SDK, published from npm) and streams
the real output back over **SSE**. It is cheap and abuse-resistant by design:

- **Fixed prompts only** — the visitor cannot send arbitrary input, so the spend surface is
  a handful of canned prompts. Editable runs live in the StackBlitz "Edit & run" tier instead.
- **Result cache** (`CACHE_TTL_MS`, default 1h) with in-flight dedup — repeated clicks replay
  the cached run (no LLM call) with a live-typing cadence, so it still feels live.
- **Per-IP rate limit** (`RATE_MAX` / `RATE_WINDOW_MS`) + a **global daily cap** (`DAILY_CAP`)
  that serves stale cache instead of spending once exceeded.
- **Locked CORS** (`ALLOWED_ORIGIN`).

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | `{ ok, examples, dailyCount }` |
| `GET` | `/run?example=<slug>` | SSE stream: `meta` → `line`\* → `done` (or `error`) |

`<slug>` ∈ `agent-basics`, `agent-streaming`, `agent-structured-output`.

## Environment

| Var | Default | Notes |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | — (**required**) | A **dedicated** key with a **hard spend cap** set in the OpenRouter dashboard. |
| `ALLOWED_ORIGIN` | `*` | Set to `https://docs.getloopscale.com` in production. |
| `PORT` | `8787` | |
| `CACHE_TTL_MS` | `3600000` | Cache freshness (1h). |
| `RATE_MAX` / `RATE_WINDOW_MS` | `12` / `300000` | Per-IP: 12 runs / 5 min. |
| `DAILY_CAP` | `500` | Max real LLM runs/day (rest from cache). |

## Run locally

```bash
cd runner
npm install
echo "OPENROUTER_API_KEY=sk-or-..." > .env
npm run dev            # node --env-file=.env server.mjs
curl -N "http://127.0.0.1:8787/run?example=agent-basics"
```

## Deploy to DigitalOcean

**Before anything: create a dedicated OpenRouter key and set a hard spend cap** on it
(OpenRouter dashboard → Keys → limit). This is the single most important safety control.

App Platform (from the Dockerfile in `runner/`):

```bash
# 1. Edit runner/.do/app.yaml — set github.repo to your owner/repo.
# 2. Create the app:
doctl apps create --spec runner/.do/app.yaml
# 3. Set the secret (or paste it in the dashboard as an encrypted env var):
doctl apps update <APP_ID> --spec runner/.do/app.yaml   # then add OPENROUTER_API_KEY as SECRET
```

DO gives the service a public URL like `https://loopzero-docs-runner-xxxxx.ondigitalocean.app`.

## Wire the docs to it

Set the docs build env so the client points at the runner:

```
NEXT_PUBLIC_RUN_ENDPOINT=https://loopzero-docs-runner-xxxxx.ondigitalocean.app
```

(In Cloudflare Pages: Settings → Environment variables. Locally: prefix the build/dev command.)

## Hardening TODO (recommended before public launch)

- Add **Cloudflare Turnstile**: issue a token on the docs page, verify it in `/run` before
  spending. Bot traffic is the main abuse vector a rate-limit alone won't stop.
- Move the cache/rate-limit state to a shared store (Redis) if you run `instance_count > 1`
  (the current state is per-process).
