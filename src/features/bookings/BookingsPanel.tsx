'use client';

import Link from 'next/link';
import { BookingForm } from './BookingForm';
import { BookingList } from './BookingList';
import { RequestError, useEventOptions, useMyBookings } from './hooks';

function LoadError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const expired = error instanceof RequestError && error.status === 401;
  return (
    <div role="alert" className="notice notice-error">
      <p>{error.message}</p>
      {expired
        ? <Link href="/login?callbackUrl=/dashboard" className="link mt-2 inline-block">Log in</Link>
        : <button type="button" onClick={onRetry} className="link mt-2">Try again</button>}
    </div>
  );
}

const Skeleton = ({ label, rows, className }: { label: string; rows: number; className: string }) => (
  <div role="status" className="space-y-4">
    <span className="sr-only">{label}</span>
    {Array.from({ length: rows }, (_, i) => <div key={i} className={`skeleton ${className}`} />)}
  </div>
);

export function BookingsPanel({ defaultEventId }: { defaultEventId?: string }) {
  const bookings = useMyBookings();
  const events = useEventOptions();

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[22rem_1fr]">
      <section aria-labelledby="reserve-heading" className="rounded-2xl bg-white p-6 lg:sticky lg:top-6">
        <h2 id="reserve-heading" className="mb-5 text-xl font-bold">Reserve seats</h2>
        {events.data
          ? <BookingForm events={events.data} defaultEventId={defaultEventId} />
          : events.isError
            ? <LoadError error={events.error} onRetry={() => events.refetch()} />
            : <Skeleton label="Loading events" rows={3} className="h-14" />}
      </section>

      <section aria-labelledby="list-heading">
        <h2 id="list-heading" className="mb-5 text-xl font-bold">Your reservations</h2>
        {bookings.data ? (
          bookings.data.length > 0 ? <BookingList bookings={bookings.data} /> : (
            <div className="rounded-2xl border-2 border-dashed border-line px-6 py-12 text-center">
              <p className="font-semibold">No reservations yet</p>
              <p className="mt-1 text-muted">Choose an event in the form, or <Link href="/resources" className="link">browse all events</Link>.</p>
            </div>
          )
        ) : bookings.isError
          ? <LoadError error={bookings.error} onRetry={() => bookings.refetch()} />
          : <Skeleton label="Loading your reservations" rows={3} className="h-28" />}
      </section>
    </div>
  );
}
