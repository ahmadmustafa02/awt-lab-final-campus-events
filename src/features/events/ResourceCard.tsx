import Link from 'next/link';
import { formatTime } from '@/lib/format';
import type { CampusEvent } from '@/lib/types';
import { Availability } from './Availability';
import { CategoryStub } from './CategoryStub';

export function ResourceCard({ event }: { event: CampusEvent }) {
  return (
    <article className="ticket ticket-link h-full">
      <CategoryStub category={event.category} startsAt={event.startsAt} />
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-5 py-5 pr-5 pl-6">
        <div>
          <h2 className="text-xl leading-snug font-bold">
            {/* The link covers the whole ticket, so its name stays just the title. */}
            <Link href={`/resources/${event.id}`} className="after:absolute after:inset-0">{event.title}</Link>
          </h2>
          <p className="mt-1.5 text-muted">{formatTime(event.startsAt)}, {event.venue}</p>
          <p className="text-muted">{event.host}</p>
        </div>
        <Availability seatsLeft={event.seatsLeft} capacity={event.capacity} />
      </div>
    </article>
  );
}
