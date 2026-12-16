import Link from 'next/link';
import { products } from '@/lib/shared';

const cloud = products.find((product) => product.slug === 'paas');

/** A small card under the table of contents that points at LoopScaleCloud. */
export function CloudCard() {
  if (!cloud) return null;
  return (
    <div className="ls-cloud-card not-prose">
      <p className="ls-label text-fd-muted-foreground">Managed runtime</p>
      <p className="font-semibold text-fd-foreground">{cloud.name}</p>
      <p className="text-fd-muted-foreground">{cloud.tagline}</p>
      <Link href={`/${cloud.slug}`}>Read about it</Link>
    </div>
  );
}
