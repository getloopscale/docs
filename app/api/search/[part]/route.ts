import { createSearchAPI } from 'fumadocs-core/search/server';
import { indexesOf, searchParts } from '@/lib/search/parts';

// One static index per section; see lib/search/parts.ts. The `advanced` type is the one whose static client
// works in fumadocs-core 16.9 (the `simple` branch of orama-static.js passes the wrapper, not the database).
export const dynamic = 'force-static';
export const revalidate = false;

export function generateStaticParams() {
  return searchParts().map((part) => ({ part }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ part: string }> }) {
  const { part } = await params;
  return createSearchAPI('advanced', { indexes: () => indexesOf(part) }).staticGET();
}
