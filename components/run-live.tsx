"use client";

import { useRef, useState } from "react";

/**
 * Primary "Run" affordance. By default it REPLAYS the real output captured at
 * build/CI time (components/example-outputs/<slug>.json) with a live-typing
 * cadence — real output, zero runtime backend, no visitor key. If a hosted
 * runner is configured via NEXT_PUBLIC_RUN_ENDPOINT, it streams a fresh LIVE run
 * over SSE instead (opt-in). Editing + running with your own key is the separate
 * "Edit & run in StackBlitz" affordance.
 */
const ENDPOINT = process.env.NEXT_PUBLIC_RUN_ENDPOINT ?? "";

type Status = "idle" | "running" | "done" | "error";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function RunLive({ example, bakedLines }: { example: string; bakedLines: string[] }) {
  const [status, setStatus] = useState<Status>("idle");
  const [lines, setLines] = useState<string[]>([]);
  const [mode, setMode] = useState<"recorded" | "live">("recorded");
  const esRef = useRef<EventSource | null>(null);
  const runId = useRef(0);

  async function replayBaked() {
    const id = ++runId.current;
    setMode("recorded");
    setLines([]);
    setStatus("running");
    for (const line of bakedLines) {
      if (runId.current !== id) return; // superseded by a newer run
      setLines((prev) => [...prev, line]);
      await sleep(220);
    }
    if (runId.current === id) setStatus("done");
  }

  function runLive() {
    esRef.current?.close();
    setMode("live");
    setLines([]);
    setStatus("running");
    const es = new EventSource(`${ENDPOINT}/run?example=${encodeURIComponent(example)}`);
    esRef.current = es;
    es.addEventListener("line", (e) => {
      try {
        setLines((prev) => [...prev, String(JSON.parse((e as MessageEvent).data).text)]);
      } catch {}
    });
    es.addEventListener("done", () => {
      setStatus("done");
      es.close();
    });
    es.addEventListener("error", (e) => {
      const hasData = Boolean((e as MessageEvent).data);
      setStatus((s) => (s === "done" && !hasData ? s : "error"));
      es.close();
    });
  }

  const run = ENDPOINT ? runLive : replayBaked;
  const label = status === "running" ? "Running…" : status === "idle" ? "Run" : "Run again";

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={run}
        disabled={status === "running"}
        className="inline-flex w-fit shrink-0 items-center gap-2 self-start rounded-lg bg-fd-primary px-4 py-2 text-sm font-semibold text-fd-primary-foreground shadow-sm transition-transform hover:-translate-y-px hover:opacity-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "running" ? (
          <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="6 3 20 12 6 21 6 3" />
          </svg>
        )}
        {label}
      </button>

      {status !== "idle" && (
        <div className="overflow-hidden rounded-lg border border-fd-border bg-[#0b0b0f] text-[13px] leading-relaxed">
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5 text-xs text-white/50">
            <span>output · {example}</span>
            <span>
              {status === "running"
                ? "running…"
                : status === "error"
                  ? "error"
                  : mode === "live"
                    ? "live run"
                    : "recorded run"}
            </span>
          </div>
          <pre className="m-0 max-h-80 overflow-auto whitespace-pre-wrap break-words p-3 font-mono text-white/90">
            {lines.join("\n")}
            {status === "running" && <span className="ml-0.5 inline-block animate-pulse">▋</span>}
            {status === "error" && lines.length === 0 && "The run failed — try again shortly."}
          </pre>
        </div>
      )}
    </div>
  );
}
