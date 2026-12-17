'use client';
import { useDocsSearch } from 'fumadocs-core/search/client';
import { oramaStaticClient } from 'fumadocs-core/search/client/orama-static';
import type { SortedResult } from 'fumadocs-core/search';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';

// Searches every part of the split index (see lib/search/parts.ts) and merges the results: each part returns
// pages in its own score order, so the merge takes the best page of every part first, then the second, and
// puts a page whose title contains the query ahead of one that does not at the same rank.
let parts: Promise<string[]> | undefined;
const loadParts = () =>
  (parts ??= fetch('/api/search-parts').then(async (res) => {
    if (!res.ok) throw new Error(`search: /api/search-parts answered ${res.status}`);
    return ((await res.json()) as { parts: string[] }).parts;
  }));

function groups(results: SortedResult[]): SortedResult[][] {
  const out: SortedResult[][] = [];
  for (const item of results) {
    if (item.type === 'page' || out.length === 0) out.push([item]);
    else out[out.length - 1].push(item);
  }
  return out;
}

const client = {
  deps: [],
  async search(query: string): Promise<SortedResult[]> {
    const names = await loadParts();
    const lists = await Promise.all(
      names.map((name) => oramaStaticClient({ from: `/api/search/${name}` }).search(query)),
    );
    const needle = query.toLowerCase();
    const ranked = lists.flatMap((list) =>
      groups(list).map((group, rank) => ({
        group,
        rank,
        title: String(group[0].content).toLowerCase().includes(needle) ? 0 : 1,
      })),
    );
    ranked.sort((a, b) => a.title - b.title || a.rank - b.rank);
    return ranked.flatMap((entry) => entry.group);
  },
};

export default function SplitSearchDialog(props: SharedProps) {
  const { search, setSearch, query } = useDocsSearch({ client });
  return (
    <SearchDialog search={search} onSearchChange={setSearch} isLoading={query.isLoading} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList items={query.data !== 'empty' ? query.data : null} />
      </SearchDialogContent>
    </SearchDialog>
  );
}
