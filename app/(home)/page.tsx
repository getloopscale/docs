import Link from 'next/link';
import { ArrowRight, BookOpen, Cloud, Layers, Terminal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { products } from '@/lib/shared';

const tierLabel: Record<string, string> = {
  apex: 'Managed runtime',
  funnel: 'Framework',
  community: 'Developer',
};

const productIcon: Record<string, LucideIcon> = {
  loopzero: Layers,
  paas: Cloud,
};

/** The docs home: what LoopScale is, how to start, and one card per product. Flat, left aligned. */
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col px-6 pb-24 pt-16 md:pt-24">
      <section className="flex max-w-3xl flex-col items-start">
        <p className="ls-label text-fd-muted-foreground mb-6 inline-flex items-center gap-2">
          <span className="bg-fd-primary inline-block size-1.5 rounded-full" aria-hidden />
          LoopScale Docs
        </p>

        <h1 className="text-fd-foreground text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-balance sm:text-5xl md:text-[3.4rem]">
          Build, ship, and scale <span className="text-fd-primary">AI agents</span>.
        </h1>

        <p className="text-fd-muted-foreground mt-6 max-w-2xl text-lg leading-relaxed text-balance">
          The full-stack TypeScript framework for AI agents. RAG, memory, and observability{' '}
          <span className="text-fd-foreground font-medium">built in</span>. Your code, your repo, no
          lock-in. The managed runtime, LoopScaleCloud, is not open yet: accounts open in waves from January 5,
          2027.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/loopzero"
            className="bg-fd-foreground text-fd-background inline-flex items-center justify-center gap-2 rounded-[7px] px-4 py-2.5 text-sm font-semibold transition-opacity duration-150 hover:opacity-90"
          >
            Get started <ArrowRight size={15} aria-hidden />
          </Link>
          <Link
            href="/loopzero/ui"
            className="border-fd-border text-fd-foreground hover:border-fd-primary inline-flex items-center justify-center gap-2 rounded-[7px] border px-4 py-2.5 text-sm font-semibold transition-colors duration-150"
          >
            <BookOpen size={15} aria-hidden /> Browse components
          </Link>
        </div>

        <div className="border-fd-border bg-fd-card mt-8 inline-flex items-center gap-3 rounded-[10px] border px-4 py-3 font-mono text-[13px]">
          <Terminal size={15} className="text-fd-muted-foreground shrink-0" aria-hidden />
          <code className="text-fd-foreground">
            <span className="text-fd-primary">$</span> npx create-loopzero my-app
          </code>
        </div>
      </section>

      <section className="mt-20">
        <div className="border-fd-border mb-6 flex items-center gap-3 border-t pt-4">
          <h2 className="ls-label text-fd-muted-foreground">Explore the docs</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const Icon = productIcon[product.slug] ?? Layers;
            return (
              <Link
                key={product.slug}
                href={`/${product.slug}`}
                className="group border-fd-border bg-fd-card hover:border-fd-primary flex flex-col rounded-[10px] border p-5 transition-colors duration-150"
              >
                <div className="flex items-center gap-2.5">
                  <span className="border-fd-border text-fd-muted-foreground group-hover:text-fd-primary inline-flex size-8 items-center justify-center rounded-[7px] border transition-colors duration-150">
                    <Icon size={16} aria-hidden />
                  </span>
                  <h3 className="text-fd-foreground text-base font-semibold tracking-[-0.01em]">{product.name}</h3>
                </div>
                <span className="ls-label text-fd-muted-foreground mt-4">{tierLabel[product.tier]}</span>
                <p className="text-fd-muted-foreground mt-2 flex-1 text-sm leading-relaxed">{product.tagline}</p>
                <span className="text-fd-foreground mt-4 inline-flex items-center gap-1 text-[13px] font-medium">
                  Read the docs
                  <ArrowRight size={13} className="text-fd-primary" aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
