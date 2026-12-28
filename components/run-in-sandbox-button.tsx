"use client";

import sdk from "@stackblitz/sdk";
import { Button } from "loopzero-ui/button";

export interface RunInSandboxButtonProps {
  title: string;
  description: string;
  files: Record<string, string>;
  /** File to focus when the project opens (e.g. ".env" so the key field is visible). */
  openFile: string;
  /** "primary" = filled button; "link" = subtle secondary text link. Default "primary". */
  variant?: "primary" | "link";
}

/**
 * Opens the example in a StackBlitz WebContainer (a Node.js runtime that runs
 * entirely in the visitor's browser — no backend, no key leaves the browser).
 * Full-tab `openProject` is used deliberately: StackBlitz's own origin serves the
 * cross-origin isolation headers the WebContainer needs, so the docs site does
 * not have to ship COOP/COEP.
 */
export function RunInSandboxButton({
  title,
  description,
  files,
  openFile,
  variant = "primary",
}: RunInSandboxButtonProps) {
  const open = () =>
    sdk.openProject({ title, description, template: "node", files }, { newWindow: true, openFile });

  const bolt = (
    <svg aria-hidden width="12" height="12" viewBox="0 0 256 366" fill="currentColor" className="shrink-0">
      <path d="M109.586 217.013H0L200.34 0l-53.926 148.987H256L55.66 366z" />
    </svg>
  );

  if (variant === "link") {
    return (
      <button
        type="button"
        onClick={open}
        className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-fd-muted-foreground underline underline-offset-2 transition-colors hover:text-fd-foreground"
      >
        {bolt}
        Edit &amp; run in StackBlitz
      </button>
    );
  }

  return (
    <Button onClick={open} className="w-fit self-start">
      {bolt}
      Run in StackBlitz
    </Button>
  );
}
