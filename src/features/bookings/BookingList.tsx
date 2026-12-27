import { CategoryStub } from '@/features/events/CategoryStub';
import { formatShort, seatCount } from '@/lib/format';
import type { Booking } from '@/lib/types';
import { OPTIMISTIC_PREFIX } from './hooks';
import { StatusBadge } from './StatusBadge';

export function BookingList({ bookings }: { bookings: Booking[] }) {
  return (
    <ul aria-label="Your reservations" className="space-y-4">
      {bookings.map(({ id, resource, seats, status }) => {
        const saving = id.startsWith(OPTIMISTIC_PREFIX);
        return (
          <li key={id} className={`ticket ${saving ? 'opacity-60' : ''}`}>
            <CategoryStub category={resource.category} startsAt={resource.startsAt} />
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5 pr-5 pl-6">
              <div className="min-w-0">
                <h3 className="text-lg leading-snug font-bold">{resource.title}</h3>
                <p className="mt-1 text-muted">{formatShort(resource.startsAt)}, {resource.venue}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-semibold">{seatCount(seats)}</span>
                {saving ? <span className="text-muted">Saving…</span> : <StatusBadge status={status} />}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
