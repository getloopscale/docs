import Link from 'next/link';
import { ArrowRight, Layers, Cpu, Palette, Cloud, Terminal, BookOpen } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { products } from '@/lib/shared';
import { GlowOrb } from '@/components/decorations';

const tierLabel: Record<string, string> = {
  apex: 'Managed runtime',
  funnel: 'Framework',
  community: 'Developer',
};

const productIcon: Record<string, LucideIcon> = {
  loopzero: Layers,
  'loopzero-sdk': Cpu,
  loopscaleui: Palette,
  paas: Cloud,
};

const GLASS_SHADOW =
  '0 1px 0 0 rgba(255,255,255,0.05) inset, 0 20px 40px -20px rgba(0,0,0,0.6), 0 40px 80px -40px color-mix(in oklch, var(--primary) 20%, transparent)';

/** Ambient never-flat backdrop — violet glow + faint grid, masked toward the top. */
function Ambient() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
      style={{
        backgroundImage: [
          'radial-gradient(48% 40% at 50% 0%, color-mix(in oklch, var(--primary) 12%, transparent), transparent 72%)',
          'linear-gradient(to right, color-mix(in oklch, var(--foreground) 4%, transparent) 1px, transparent 1px)',
          'linear-gradient(to bottom, color-mix(in oklch, var(--foreground) 4%, transparent) 1px, transparent 1px)',
        ].join(', '),
        backgroundSize: '100% 100%, 48px 48px, 48px 48px',
        maskImage: 'radial-gradient(120% 90% at 50% 0%, #000 55%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(120% 90% at 50% 0%, #000 55%, transparent 100%)',
      }}
    />
  );
}

export default function HomePage() {
  return (
    <main className="relative flex flex-1 flex-col items-center overflow-hidden px-6 pb-24 pt-20 md:pt-28">
      <Ambient />
      <GlowOrb className="left-[-15%] top-[-8%] h-[520px] w-[520px]" />
      <GlowOrb className="right-[-12%] top-[30%] h-[420px] w-[420px] opacity-60" />

      {/* HERO */}
      <section className="relative flex max-w-3xl flex-col items-center text-center">
        <div className="reveal text-fd-muted-foreground border-fd-border bg-fd-card/60 mb-8 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] backdrop-blur">
          <span className="text-fd-primary text-base leading-none">●</span>
          LoopScale Docs
        </div>

        <h1
          className="reveal text-balance text-fd-foreground text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl"
          style={{ animationDelay: '0.05s' }}
        >
          Build, ship, and scale{' '}
          <span className="text-fd-primary">AI agents</span>.
        </h1>

        <p
          className="reveal text-balance text-fd-muted-foreground mt-7 max-w-2xl text-lg"
          style={{ animationDelay: '0.1s' }}
        >
          The full-stack TypeScript framework and managed runtime for AI agents. RAG, memory, and
          observability — <span className="text-fd-foreground font-medium">built in</span>. Your code,
          your repo, no lock-in.
        </p>

        <div className="reveal mt-9 flex flex-col items-center gap-3 sm:flex-row" style={{ animationDelay: '0.15s' }}>
          <Link
            href="/loopzero"
            className="bg-fd-primary text-fd-primary-foreground inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-transform duration-200 hover:-translate-y-0.5"
            style={{ boxShadow: '0 0 32px color-mix(in oklch, var(--primary) 30%, transparent)' }}
          >
            Get started <ArrowRight size={15} />
          </Link>
          <Link
            href="/loopscaleui"
            className="border-fd-border bg-fd-card/60 text-fd-foreground hover:border-fd-primary/50 inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-medium backdrop-blur transition-colors"
          >
            <BookOpen size={15} /> Browse components
          </Link>
        </div>

        {/* install snippet */}
        <div
          className="reveal border-fd-border bg-fd-card/70 mt-8 inline-flex items-center gap-3 rounded-lg border px-4 py-2.5 font-mono text-sm backdrop-blur"
          style={{ animationDelay: '0.2s', boxShadow: GLASS_SHADOW }}
        >
          <Terminal size={15} className="text-fd-primary shrink-0" />
          <code className="text-fd-foreground">
            <span className="text-fd-primary">$</span> npx create-loopzero my-app
          </code>
        </div>
      </section>

      {/* PRODUCT GRID */}
      <section className="relative mt-20 w-full max-w-5xl">
        <div className="reveal text-fd-muted-foreground/70 mb-5 text-center font-mono text-[11px] uppercase tracking-[0.2em]">
          Explore the docs
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, i) => {
            const Icon = productIcon[product.slug] ?? Layers;
            const commercial = product.tier === 'apex';
            return (
              <Link
                key={product.slug}
                href={`/${product.slug}`}
                className="reveal group border-fd-border bg-fd-card/70 hover:border-fd-primary/50 relative flex flex-col rounded-[var(--radius)] border p-5 backdrop-blur transition-all duration-200 ease-out hover:-translate-y-0.5"
                style={{ animationDelay: `${0.1 + i * 0.06}s`, boxShadow: GLASS_SHADOW }}
              >
                <span
                  className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors ${
                    commercial
                      ? 'border-fd-primary/25 text-fd-primary'
                      : 'border-fd-border text-fd-primary'
                  } group-hover:border-fd-primary group-hover:bg-fd-primary group-hover:text-fd-primary-foreground`}
                  style={{ background: 'color-mix(in oklch, var(--primary) 8%, transparent)' }}
                >
                  <Icon size={17} />
                </span>
                <div className="flex items-center gap-2">
                  <h2 className="text-fd-foreground group-hover:text-fd-primary text-base font-semibold transition-colors">
                    {product.name}
                  </h2>
                  {commercial && (
                    <span className="border-fd-primary/25 text-fd-primary/80 rounded border px-1.5 py-px font-mono text-[8.5px] uppercase tracking-wider">
                      Paid
                    </span>
                  )}
                </div>
                <span className="text-fd-muted-foreground/70 mt-1 font-mono text-[10px] uppercase tracking-[0.14em]">
                  {tierLabel[product.tier]}
                </span>
                <p className="text-fd-muted-foreground mt-2 flex-1 text-sm leading-relaxed">{product.tagline}</p>
                <span className="text-fd-primary mt-4 inline-flex items-center gap-1 text-xs font-medium">
                  Read the docs
                  <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
