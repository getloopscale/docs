import { readFileSync } from "node:fs";
import { join } from "node:path";

import { RunInSandboxButton } from "./run-in-sandbox-button";

/**
 * Server component (runs at build time / static export). Reads the verbatim
 * example source from `components/sandbox-examples/<example>.txt` and seeds a
 * standalone StackBlitz project that installs the PUBLISHED `loopzero-sdk` from
 * npm — validated to boot inside a WebContainer (7 deps, ~17s install).
 *
 * `zod` is required even for examples that don't use it directly: the published
 * SDK bundle imports it as an (optional) peer dependency.
 */

const SANDBOX_ENV = [
  "# 1. Paste your OpenRouter API key below (https://openrouter.ai/keys).",
  "# 2. Save — StackBlitz re-runs the example automatically.",
  "# The key stays in your browser; it is sent only to OpenRouter, never to LoopScale.",
  "OPENROUTER_API_KEY=",
  "",
].join("\n");

function sandboxPackageJson(example: string): string {
  return JSON.stringify(
    {
      name: `loopzero-${example}`,
      private: true,
      type: "module",
      scripts: { start: "tsx --env-file=.env index.ts" },
      dependencies: { "loopzero-sdk": "^2.30.0", zod: "^4.0.0" },
      devDependencies: { tsx: "^4.19.0" },
    },
    null,
    2,
  );
}

export interface RunInSandboxProps {
  /** Basename of a file under `components/sandbox-examples/` (without `.txt`). */
  example: string;
  title?: string;
  description?: string;
}

export function RunInSandbox({ example, title, description }: RunInSandboxProps) {
  const code = readFileSync(
    join(process.cwd(), "components", "sandbox-examples", `${example}.txt`),
    "utf8",
  );

  const files: Record<string, string> = {
    "index.ts": code,
    "package.json": sandboxPackageJson(example),
    ".env": SANDBOX_ENV,
  };

  return (
    <div className="not-prose my-6 flex flex-col gap-4 rounded-xl border border-fd-border bg-fd-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-fd-primary/10 text-fd-primary">
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="6 3 20 12 6 21 6 3" />
          </svg>
        </div>
        <div>
          <p className="m-0 text-sm font-semibold text-fd-foreground">Try it live</p>
          <p className="m-0 mt-0.5 text-sm text-fd-muted-foreground">
            Runs in your browser via a StackBlitz WebContainer — no install. Bring your own{" "}
            <a
              href="https://openrouter.ai/keys"
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-2"
            >
              OpenRouter key
            </a>
            ; it never leaves your browser.
          </p>
        </div>
      </div>
      <RunInSandboxButton
        title={title ?? `LoopZero SDK — ${example}`}
        description={description ?? "Runnable loopzero-sdk example"}
        files={files}
        openFile=".env"
      />
    </div>
  );
}
