// Hosted "Run" endpoint for the LoopZero docs.
//
// GENERIC executor: it runs the ACTUAL example file (runner/examples/<slug>.ts,
// generated verbatim from loopzero-sdk/examples/<slug>/run.ts) as a subprocess
// with the demo key, captures stdout, and streams it line-by-line over SSE.
// Adding an example = drop a new file (via `pnpm generate:sdk-examples`); no code
// change here. Fixed prompts + a result cache + per-IP rate limit + a global daily
// cap keep cost near-zero and abuse bounded: repeated clicks replay the cached run
// (no LLM call) with a live-typing cadence, so it still feels live.
//
// Env:
//   OPENROUTER_API_KEY   (required) — a DEDICATED demo key with a hard spend cap.
//   ALLOWED_ORIGIN       (default "*") — set to https://docs.getloopscale.com in prod.
//   PORT                 (default 8787)
//   CACHE_TTL_MS         (default 3600000 = 1h)
//   RUN_TIMEOUT_MS       (default 90000)
//   RATE_MAX / RATE_WINDOW_MS  (default 12 runs / 5 min per IP)
//   DAILY_CAP            (default 500 real LLM runs/day across all examples)

import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const EXAMPLES_DIR = join(HERE, "examples");
const TSX_BIN = join(HERE, "node_modules", ".bin", "tsx");
const CWD = mkdtempSync(join(tmpdir(), "loopzero-run-"));

const PORT = Number(process.env.PORT ?? 8787);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? "*";
const API_KEY = process.env.OPENROUTER_API_KEY;
const CACHE_TTL_MS = Number(process.env.CACHE_TTL_MS ?? 3_600_000);
const RUN_TIMEOUT_MS = Number(process.env.RUN_TIMEOUT_MS ?? 90_000);
const RATE_MAX = Number(process.env.RATE_MAX ?? 12);
const RATE_WINDOW_MS = Number(process.env.RATE_WINDOW_MS ?? 300_000);
const DAILY_CAP = Number(process.env.DAILY_CAP ?? 500);

if (!API_KEY) {
  console.error("FATAL: OPENROUTER_API_KEY is required (a spend-capped demo key).");
  process.exit(1);
}

// ---- generic example executor ----------------------------------------------
function availableExamples() {
  try {
    return readdirSync(EXAMPLES_DIR)
      .filter((f) => f.endsWith(".ts"))
      .map((f) => f.slice(0, -3))
      .sort();
  } catch {
    return [];
  }
}

function runExample(slug) {
  return new Promise((resolve, reject) => {
    const child = spawn(TSX_BIN, [join(EXAMPLES_DIR, `${slug}.ts`)], {
      cwd: CWD,
      env: { ...process.env, OPENROUTER_API_KEY: API_KEY },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(Object.assign(new Error("timeout"), { code: "timeout" }));
    }, RUN_TIMEOUT_MS);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(Object.assign(e, { code: "spawn_failed" }));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        return reject(Object.assign(new Error(err.trim() || `exit ${code}`), { code: "run_failed" }));
      }
      const lines = out.split("\n").filter((l) => !l.startsWith("[loopzero-sdk]"));
      while (lines.length && lines[lines.length - 1] === "") lines.pop();
      resolve(lines);
    });
  });
}

// ---- cache (with in-flight dedup) + rate limit + daily cap ------------------
const cache = new Map(); // slug -> { lines, ts }
const inflight = new Map(); // slug -> Promise<lines>
const hits = new Map(); // ip -> number[]
let dailyCount = 0;
let dailyResetAt = dayStart() + 86_400_000;

function dayStart() {
  const now = Date.now();
  return now - (now % 86_400_000);
}
function rollDaily() {
  if (Date.now() >= dailyResetAt) {
    dailyCount = 0;
    dailyResetAt = dayStart() + 86_400_000;
  }
}
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > RATE_MAX;
}

async function getLines(slug) {
  const cached = cache.get(slug);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return { lines: cached.lines, cached: true };
  if (inflight.has(slug)) return { lines: await inflight.get(slug), cached: true };

  rollDaily();
  if (dailyCount >= DAILY_CAP) {
    if (cached) return { lines: cached.lines, cached: true };
    throw Object.assign(new Error("daily demo cap reached"), { code: "daily_cap" });
  }

  const p = (async () => {
    dailyCount += 1;
    const lines = await runExample(slug);
    cache.set(slug, { lines, ts: Date.now() });
    return lines;
  })();
  inflight.set(slug, p);
  try {
    return { lines: await p, cached: false };
  } finally {
    inflight.delete(slug);
  }
}

// ---- HTTP -------------------------------------------------------------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Vary", "Origin");
}

const server = createServer(async (req, res) => {
  cors(res);
  if (req.method === "OPTIONS") return res.writeHead(204).end();

  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true, examples: availableExamples(), dailyCount }));
  }

  if (url.pathname === "/run") {
    const slug = url.searchParams.get("example") ?? "";
    if (!availableExamples().includes(slug)) {
      res.writeHead(404, { "content-type": "application/json" });
      return res.end(JSON.stringify({ error: "unknown_example" }));
    }

    const ip = (req.headers["x-forwarded-for"]?.split(",")[0] ?? req.socket.remoteAddress ?? "?").trim();
    if (rateLimited(ip)) {
      res.writeHead(429, { "content-type": "application/json" });
      return res.end(JSON.stringify({ error: "rate_limited" }));
    }

    res.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      connection: "keep-alive",
    });
    const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

    try {
      const { lines, cached } = await getLines(slug);
      send("meta", { example: slug, cached });
      for (const line of lines) {
        send("line", { text: line });
        await sleep(220); // live-typing cadence (also for cached replays)
      }
      send("done", { ok: true });
    } catch (err) {
      send("error", { code: err?.code ?? "run_failed", message: "The demo run failed — try again shortly." });
    } finally {
      res.end();
    }
    return;
  }

  res.writeHead(404).end();
});

server.listen(PORT, () => console.log(`loopzero-docs-runner on :${PORT} (origin ${ALLOWED_ORIGIN})`));
