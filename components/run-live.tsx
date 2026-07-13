"use client";

import { useRef, useState } from "react";

/**
 * Primary "Run" affordance: executes the fixed example on the hosted runner and
 * streams the REAL output inline (SSE), no new tab and no API key from the
 * visitor. The runner replays a cached run with a live-typing cadence, so it
 * feels live even when it costs nothing. Configure the endpoint with
 * NEXT_PUBLIC_RUN_ENDPOINT (defaults to the production runner).
 */
const ENDPOINT = process.env.NEXT_PUBLIC_RUN_ENDPOINT ?? "https://run.getloopscale.com";

type Status = "idle" | "running" | "done" | "error";

export function RunLive({ example }: { example: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [lines, setLines] = useState<string[]>([]);
  const [cached, setCached] = useState(false);
  const esRef = useRef<EventSource | null>(null);

  function run() {
    esRef.current?.close();
    setLines([]);
    setCached(false);
    setStatus("running");

    const es = new EventSource(`${ENDPOINT}/run?example=${encodeURIComponent(example)}`);
    esRef.current = es;

    es.addEventListener("meta", (e) => {
      try {
        setCached(Boolean(JSON.parse((e as MessageEvent).data).cached));
      } catch {}
    });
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
      // A custom server error carries data; a bare connection-close does not.
      const hasData = Boolean((e as MessageEvent).data);
      setStatus((s) => (s === "done" && !hasData ? s : "error"));
      es.close();
    });
  }

  const label =
    status === "running" ? "Running…" : status === "done" || status === "error" ? "Run again" : "Run";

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
                  : cached
                    ? "recorded run"
                    : "live run"}
            </span>
          </div>
          <pre className="m-0 max-h-80 overflow-auto whitespace-pre-wrap break-words p-3 font-mono text-white/90">
            {lines.join("\n")}
            {status === "running" && <span className="ml-0.5 inline-block animate-pulse">▋</span>}
            {status === "error" && lines.length === 0 && "The demo run failed — try again shortly."}
          </pre>
        </div>
      )}
    </div>
  );
}
