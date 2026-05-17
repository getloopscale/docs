import Link from 'next/link';
import { products } from '@/lib/shared';
import { GlowOrb } from '@/components/decorations';

const tierLabel: Record<string, string> = {
  apex: 'Apex',
  funnel: 'Funnel',
  community: 'Community',
};

export default function HomePage() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-24">
      <div className="bg-hero-glow pointer-events-none absolute inset-0 -z-10" />
      <GlowOrb className="left-[-15%] top-[-5%] h-[520px] w-[520px]" />
      <GlowOrb className="right-[-12%] top-[35%] h-[420px] w-[420px] opacity-60" />

      <section className="relative max-w-3xl text-center">
        <div className="text-fd-muted-foreground border-fd-border bg-fd-card/60 mb-8 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] backdrop-blur">
          <span className="text-fd-primary text-base leading-none">●</span>
          For developers and teams shipping real software
        </div>

        <h1 className="text-balance text-fd-foreground text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
          Build and ship apps and automations{' '}
          <span className="text-fd-primary relative inline-block">
            from a prompt
            <svg
              className="absolute -bottom-2 left-0 h-3 w-full"
              viewBox="0 0 320 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 10C50 4 100 2 150 6C200 10 250 4 318 8"
                stroke="hsl(var(--primary))"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </span>
          .
        </h1>

        <p className="text-balance text-fd-muted-foreground mx-auto mt-8 max-w-2xl text-lg">
          From a one-line description to a working app at a live URL in four
          minutes — with the code in your repo, the stack you chose, and{' '}
          <span className="text-fd-foreground font-medium">no lock-in</span>.
        </p>

        <p className="text-fd-muted-foreground/80 mx-auto mt-4 max-w-2xl text-sm italic">
          A real app — code in your repo, running on real infrastructure — not
          a generated preview.
        </p>

        <p className="text-fd-muted-foreground mx-auto mt-10 max-w-2xl text-sm">
          <span className="text-fd-foreground font-medium">LoopCode</span> codes
          it.{' '}
          <span className="text-fd-foreground font-medium">LoopZero</span> shapes
          the app.{' '}
          <span className="text-fd-foreground font-medium">LoopScale</span>{' '}
          ships it to production.
        </p>
      </section>

      <section className="relative mt-16 grid w-full max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Link
            key={product.slug}
            href={`/${product.slug}`}
            className="group bg-fd-card/70 border-fd-border hover:border-fd-primary/50 hover:shadow-[0_0_32px_hsl(var(--primary)/0.22)] relative flex flex-col rounded-[var(--radius)] border p-6 backdrop-blur transition-all duration-200 ease-out hover:-translate-y-0.5"
          >
            <span className="text-fd-muted-foreground font-mono text-[10px] font-medium uppercase tracking-[0.16em]">
              <span className="text-fd-primary mr-1.5">●</span>
              {tierLabel[product.tier]}
            </span>
            <h2 className="text-fd-foreground group-hover:text-fd-primary mt-3 text-lg font-semibold transition-colors">
              {product.name}
            </h2>
            <p className="text-fd-muted-foreground mt-2 text-sm leading-relaxed">
              {product.tagline}
            </p>
          </Link>
        ))}
      </section>
    </main>
  );
}
