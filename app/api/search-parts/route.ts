import { searchParts } from '@/lib/search/parts';

// The list of search index parts the search dialog loads; see lib/search/parts.ts.
export const dynamic = 'force-static';
export const revalidate = false;

export function GET() {
  return Response.json({ parts: searchParts() });
}
