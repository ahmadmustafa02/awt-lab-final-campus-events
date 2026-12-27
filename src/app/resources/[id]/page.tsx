import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Availability } from '@/features/events/Availability';
import { categoryColor } from '@/features/events/CategoryStub';
import { ApiError, apiFetch } from '@/lib/api';
import { formatLongDate, formatTime } from '@/lib/format';
import type { CampusEvent, Page } from '@/lib/types';

// ISR: served from cache and rebuilt at most once a minute. A new reservation also
// refreshes the page at once (see api/bookings/route.ts).
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

/** Pre-builds every known event. If the API is down during a build, pages are built on first visit. */
export async function generateStaticParams() {
  try {
    const { data } = await apiFetch<Page<CampusEvent>>('/resources?limit=50');
    return data.map(({ id }) => ({ id }));
  } catch {
    return [];
  }
}

async function getEvent(id: string): Promise<CampusEvent> {
  try {
    const { data } = await apiFetch<{ data: CampusEvent }>(`/resources/${encodeURIComponent(id)}`, { next: { revalidate: 60 } });
    return data;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await getEvent((await params).id);
  return { title: event.title, description: event.description };
}

export default async function EventPage({ params }: Props) {
  const event = await getEvent((await params).id);
  const facts = [
    ['Date', formatLongDate(event.startsAt)],
    ['Time', `${formatTime(event.startsAt)} to ${formatTime(event.endsAt)}`],
    ['Venue', event.venue],
    ['Host', event.host],
  ];

  return (
    <>
      <Link href="/resources" className="link">All events</Link>
      <article className="ticket-large mt-5 grid overflow-hidden rounded-2xl bg-white lg:grid-cols-[1fr_22rem]">
        <div className={`px-6 py-10 sm:px-10 sm:py-14 ${categoryColor[event.category]}`}>
          <Link href={`/resources?q=${event.category}`} className="font-semibold underline underline-offset-4">{event.category}</Link>
          <h1 className="mt-3 text-4xl leading-[1.05] font-extrabold sm:text-6xl">{event.title}</h1>
          <p className="mt-6 max-w-[55ch] text-lg sm:text-xl">{event.description}</p>
        </div>
        <div className="flex flex-col gap-7 border-dashed border-line px-6 py-8 max-lg:border-t-2 sm:px-8 lg:border-l-2">
          <dl className="space-y-4">
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt className="text-sm text-muted">{term}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto space-y-5">
            <Availability seatsLeft={event.seatsLeft} capacity={event.capacity} />
            {event.seatsLeft > 0
              ? <Link href={`/dashboard?event=${event.id}`} className="button w-full">Reserve seats</Link>
              : <Link href={`/resources?q=${event.category}`} className="button button-quiet w-full">See other {event.category} events</Link>}
          </div>
        </div>
      </article>
    </>
  );
}
