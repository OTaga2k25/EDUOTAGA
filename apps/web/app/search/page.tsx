import type { Metadata } from 'next';
import { canonical } from '@/lib/seo';
import Link from 'next/link';
import { Suspense } from 'react';
import { SearchBar } from '@/components/search/search-bar';
import { Badge, EmptyState, SectionHeading } from '@eduotaga/ui/web';
import { search } from '@/services/search-service';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search experiments, subjects, and videos on EDUOTAGA.',
  ...canonical('/search'),
  // Every ?q= permutation is a distinct URL. Indexing them creates unbounded
  // near-duplicate pages, so results are crawlable but not indexable.
  robots: { index: false, follow: true },
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string | string[] }>;
}

const TYPE_LABEL = { experiment: 'Experiment', subject: 'Subject', video: 'Video' } as const;

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q: raw } = await searchParams;
  const q = (Array.isArray(raw) ? raw[0] ?? '' : raw ?? '').trim().slice(0, 200);
  const results = q ? await search(q) : [];

  return (
    <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <SectionHeading
        eyebrow="Search"
        title={q ? `Results for “${q}”` : 'Search EDUOTAGA'}
        description="Find experiments, subjects, and videos across the whole platform."
      />

      <div className="mt-5">
        <Suspense fallback={
          <form action="/search" method="get" role="search" className="flex min-w-0 gap-2">
            <label htmlFor="page-search-fallback" className="sr-only">Search EDUOTAGA</label>
            <input id="page-search-fallback" name="q" type="search" defaultValue={q} maxLength={200} placeholder="Search experiments, topics..." className="min-w-0 flex-1 rounded-xl border-2 border-black bg-background px-3 py-3 text-base text-foreground dark:border-white" />
            <button type="submit" className="min-h-12 shrink-0 rounded-xl border-2 border-black bg-neo-yellow px-3 font-bold text-black">Search</button>
          </form>
        }>
          <SearchBar variant="page" />
        </Suspense>
      </div>

      {!q && (
        <div className="mt-6">
          <h2 className="text-sm font-bold text-foreground">Quick searches</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {['Physics', 'Chemistry', 'Biology', 'Stokes', 'Convex lens', 'Vernier calipers'].map((term) => (
              <Link key={term} href={'/search?q=' + encodeURIComponent(term)} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground hover:bg-border/20 focus-visible:outline-2">{term}</Link>
            ))}
          </div>
          <Link href="/experiments" className="mt-4 inline-flex min-h-11 items-center font-bold text-foreground underline underline-offset-4">Browse all experiments</Link>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3">
        {q && results.length > 0 && <p className="text-sm text-muted-foreground" role="status">{results.length} matching results shown</p>}
        {q.trim() && results.length === 0 && (
          <EmptyState title="No results" description="Try a different search term." />
        )}

        {results.map((result) => (
          <Link
            key={`${result.type}-${result.id}`}
            href={result.url}
            className="flex flex-col gap-1 rounded-2xl border border-border p-4 hover:bg-border/20"
          >
            <div className="flex items-center gap-2">
              <Badge tone="primary">{TYPE_LABEL[result.type]}</Badge>
              {result.subjectName && <span className="text-xs text-muted">{result.subjectName}</span>}
            </div>
            <p className="font-medium text-foreground">{result.title}</p>
            <p className="line-clamp-2 text-sm text-muted">{result.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
