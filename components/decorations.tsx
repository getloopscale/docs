/**
 * Decorations — Violet Forge ambient glows.
 *
 * Ported from loopscale-website/src/components/Decorations.tsx so the
 * documentation site shares the same atmosphere as the marketing site.
 * Pure CSS — no JS work after mount, safe for SSR.
 */

interface DecorationProps {
  className?: string;
}

/**
 * GlowOrb — soft radial violet glow. Use behind headlines or feature
 * cards to add lift without a hard shadow.
 */
export function GlowOrb({ className = '' }: DecorationProps) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
      style={{
        background:
          'radial-gradient(circle at center, color-mix(in oklch, var(--primary) 25%, transparent) 0%, color-mix(in oklch, var(--primary) 8%, transparent) 40%, transparent 70%)',
      }}
      aria-hidden="true"
    />
  );
}

/**
 * AmbientGlow — fixed, page-wide soft violet wash anchored to a corner.
 * Used as a chrome accent in docs layouts so the violet tone reads even
 * on long pages without overpowering the content.
 */
export function AmbientGlow({ className = '' }: DecorationProps) {
  return (
    <div
      className={`pointer-events-none fixed -z-10 rounded-full blur-3xl ${className}`}
      style={{
        background:
          'radial-gradient(circle at center, color-mix(in oklch, var(--primary) 18%, transparent) 0%, color-mix(in oklch, var(--primary) 5%, transparent) 45%, transparent 75%)',
      }}
      aria-hidden="true"
    />
  );
}
