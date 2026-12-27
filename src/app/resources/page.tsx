import type { Metadata } from 'next';
import Link from 'next/link';
import { ResourceCard } from '@/features/events/ResourceCard';
import { apiFetch } from '@/lib/api';
import { getRequestContext } from '@/lib/request-context';
import type { CampusEvent, Page } from '@/lib/types';

export const metadata: Metadata = { title: 'Events' };

// SSR: rendered for every request, so searches and seat counts are always current.
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 8;

type SearchParams = Promise<{ q?: string | string[]; page?: string | string[] }>;
const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? '';

const hrefFor = (q: string, page: number) => {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (page > 1) params.set('page', String(page));
  return params.size ? `/resources?${params}` : '/resources';
};

export default async function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = first(params.q).trim();
  const page = Math.max(1, Number.parseInt(first(params.page), 10) || 1);

  const { correlationId, log } = await getRequestContext();
  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), q });
  const { data: events, meta } = await apiFetch<Page<CampusEvent>>(`/resources?${query}`, { cache: 'no-store', correlationId });
  log.info({ page, total: meta.total }, 'events page rendered');

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-4xl font-extrabold sm:text-5xl">Events</h1>
        {/* A plain GET form: works without JavaScript and keeps the search in the URL. */}
        <form key={q} action="/resources" role="search" className="flex w-full gap-2 sm:w-auto">
          <label htmlFor="q" className="sr-only">Search events</label>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Title, society or venue" className="field sm:w-72" />
          <button className="button">Search</button>
        </form>
      </div>

      <p className="mt-6 text-muted">
        {meta.total} {meta.total === 1 ? 'event' : 'events'}
        {q && <> matching “{q}”. <Link href="/resources" className="link">Show all events</Link></>}
      </p>

      {events.length > 0 ? (
        <ul className="mt-6 grid gap-5 lg:grid-cols-2">
          {events.map((event) => <li key={event.id}><ResourceCard event={event} /></li>)}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-line px-6 py-14 text-center">
          <p className="font-semibold">No events here</p>
          <p className="mt-1 text-muted">Try a shorter word, or a category such as Tech or Sports.</p>
        </div>
      )}

      {meta.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-5">
          {page > 1 && <Link href={hrefFor(q, Math.min(page - 1, meta.totalPages))} rel="prev" className="button bg-white text-ink hover:bg-line">Previous</Link>}
          <span>Page {page} of {meta.totalPages}</span>
          {page < meta.totalPages && <Link href={hrefFor(q, page + 1)} rel="next" className="button bg-white text-ink hover:bg-line">Next</Link>}
        </nav>
      )}
    </>
  );
}
