"use client";

import sdk from "@stackblitz/sdk";

export interface RunInSandboxButtonProps {
  title: string;
  description: string;
  files: Record<string, string>;
  /** File to focus when the project opens (e.g. ".env" so the key field is visible). */
  openFile: string;
}

/**
 * Opens the example in a StackBlitz WebContainer (a Node.js runtime that runs
 * entirely in the visitor's browser — no backend, no key leaves the browser).
 * Full-tab `openProject` is used deliberately: StackBlitz's own origin serves the
 * cross-origin isolation headers the WebContainer needs, so the docs site does
 * not have to ship COOP/COEP.
 */
export function RunInSandboxButton({ title, description, files, openFile }: RunInSandboxButtonProps) {
  return (
    <button
      type="button"
      onClick={() =>
        sdk.openProject(
          { title, description, template: "node", files },
          { newWindow: true, openFile },
        )
      }
      className="inline-flex w-fit shrink-0 items-center gap-2 self-start rounded-lg bg-fd-primary px-4 py-2 text-sm font-semibold text-fd-primary-foreground shadow-sm transition-transform hover:-translate-y-px hover:opacity-95 active:translate-y-0"
    >
      <svg
        aria-hidden
        width="14"
        height="14"
        viewBox="0 0 256 366"
        fill="currentColor"
        className="shrink-0"
      >
        <path d="M109.586 217.013H0L200.34 0l-53.926 148.987H256L55.66 366z" />
      </svg>
      Run in StackBlitz
    </button>
  );
}
