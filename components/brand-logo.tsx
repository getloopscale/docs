/**
 * The LoopScale mark and wordmark, drawn from `company/brand/favicon.svg`: two arcs in the text
 * color around a dot in the accent mark color. Only the dot takes the brand color.
 */
export function BrandLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden className="shrink-0">
        <circle cx="12" cy="18" r="2.6" fill="var(--primary)" />
        <path d="M20,18 A8,8 0 0 1 4,18 A12,12 0 0 1 28,18" fill="none" stroke="currentColor" strokeWidth="4" />
      </svg>
      <span className="text-[15px] font-semibold tracking-[-0.02em]">LoopScale</span>
      <span className="ls-label text-fd-muted-foreground">Docs</span>
    </span>
  );
}
