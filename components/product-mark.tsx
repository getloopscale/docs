/** The LoopScale loop mark at icon size: the lime dot and the open arc from the brand logotypes. */
export function ProductMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className} width="16" height="16">
      <circle cx="12" cy="18" r="3.2" fill="var(--color-fd-primary)" />
      <path d="M20,18 A8,8 0 0 1 4,18 A12,12 0 0 1 28,18" fill="none" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}
