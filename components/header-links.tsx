import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { consoleUrl, websiteUrl } from '@/lib/shared';

/** The links on the right of the header: back to the website, the console, and the quickstart. */
export function HeaderLinks() {
  return (
    <div className="flex items-center gap-1.5">
      <a href={websiteUrl} className="ls-header-link max-lg:hidden">
        Website
        <ArrowUpRight size={13} aria-hidden />
      </a>
      <a href={consoleUrl} className="ls-header-console max-md:hidden">
        Console
      </a>
      <Link href="/loopzero/quickstart" className="ls-header-cta max-sm:hidden">
        Get started
      </Link>
    </div>
  );
}
