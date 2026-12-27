import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { StatusBadge } from '@/features/bookings/StatusBadge';
import { AdvanceStatus } from '@/features/staff/AdvanceStatus';
import { apiFetch } from '@/lib/api';
import { formatShort, seatCount } from '@/lib/format';
import { getRequestContext } from '@/lib/request-context';
import { requireAccessToken } from '@/lib/token';
import type { Booking } from '@/lib/types';

export const metadata: Metadata = { title: 'Manage reservations' };

export default async function StaffPage() {
  // Checked again here on purpose: the middleware is only the first gate.
  const session = await auth();
  if (session?.user.role !== 'staff') redirect('/login?reason=staff&callbackUrl=/staff');

  const { correlationId, log } = await getRequestContext();
  const { data: bookings } = await apiFetch<{ data: Booking[] }>('/bookings', {
    token: await requireAccessToken(),
    correlationId,
    cache: 'no-store',
  });
  log.info({ count: bookings.length }, 'staff page rendered');

  return (
    <>
      <h1 className="text-4xl font-extrabold sm:text-5xl">Manage reservations</h1>
      <p className="mt-4 max-w-[60ch] text-muted">
        Confirm a reservation, then mark it attended after the event. A status cannot be moved back.
      </p>
      {bookings.length === 0 ? (
        <div className="mt-10 rounded-2xl border-2 border-dashed border-line px-6 py-14 text-center">
          <p className="font-semibold">Nothing to confirm</p>
          <p className="mt-1 text-muted">Reservations appear here as soon as students make them.</p>
        </div>
      ) : (
        <ul className="mt-10 divide-y divide-mist rounded-2xl bg-white">
          {bookings.map(({ id, resource, user, seats, status }) => (
            <li key={id} className="grid items-center gap-x-6 gap-y-3 px-6 py-5 sm:grid-cols-[1fr_auto_auto] lg:grid-cols-[1fr_12rem_7rem_9.5rem]">
              <div className="max-sm:order-first">
                <h2 className="text-lg font-bold">{resource.title}</h2>
                <p className="text-muted">{formatShort(resource.startsAt)}, {resource.venue}</p>
              </div>
              <p>{user.name}, {seatCount(seats)}</p>
              <div><StatusBadge status={status} /></div>
              <AdvanceStatus id={id} status={status} title={`${resource.title}, ${user.name}`} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
