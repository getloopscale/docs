import { readFileSync } from "node:fs";
import { join } from "node:path";

import { RunInSandboxButton } from "./run-in-sandbox-button";
import { RunLive } from "./run-live";

/**
 * Server component (runs at build time). `examples/<example>.ts` is the only copy of an example:
 * `tsc` checks it against the installed `loopzero-sdk`, the page includes it as its code block, and
 * this component opens the same file in StackBlitz with the same SDK version.
 *
 * `zod` is required even for examples that do not import it: the published SDK bundle imports it
 * as a peer dependency.
 */

const SDK_VERSION = (
  JSON.parse(
    readFileSync(join(process.cwd(), "node_modules", "loopzero-sdk", "package.json"), "utf8"),
  ) as { version: string }
).version;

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
      dependencies: { "loopzero-sdk": SDK_VERSION, zod: "^4.0.0" },
      devDependencies: { tsx: "^4.19.0" },
    },
    null,
    2,
  );
}

export interface RunInSandboxProps {
  /** Basename of a file under `examples/` (without `.ts`). */
  example: string;
  title?: string;
  description?: string;
}

function bakedOutput(example: string): string[] {
  try {
    const raw = readFileSync(
      join(process.cwd(), "components", "example-outputs", `${example}.json`),
      "utf8",
    );
    const parsed = JSON.parse(raw) as { lines?: string[] };
    return Array.isArray(parsed.lines) ? parsed.lines : [];
  } catch {
    return [];
  }
}

export function RunInSandbox({ example, title, description }: RunInSandboxProps) {
  const code = readFileSync(join(process.cwd(), "examples", `${example}.ts`), "utf8");

  const files: Record<string, string> = {
    "index.ts": code,
    "package.json": sandboxPackageJson(example),
    ".env": SANDBOX_ENV,
  };

  const bakedLines = bakedOutput(example);

  return (
    <div className="not-prose my-6 flex flex-col gap-3 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-fd-primary/10 text-fd-primary">
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="6 3 20 12 6 21 6 3" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-sm font-semibold text-fd-foreground">Try it live</p>
          <p className="m-0 mt-0.5 text-sm text-fd-muted-foreground">
            {bakedLines.length > 0
              ? "Run replays the recorded output here, with no setup and no key. To edit the code and run it with your own key: "
              : "Edit the code and run it with your own key: "}
            <span className="whitespace-nowrap">
              <RunInSandboxButton
                title={title ?? `LoopZero SDK — ${example}`}
                description={description ?? "Runnable loopzero-sdk example"}
                files={files}
                openFile=".env"
                variant="link"
              />
            </span>
          </p>
        </div>
      </div>
      {bakedLines.length > 0 && <RunLive example={example} bakedLines={bakedLines} />}
    </div>
  );
}
