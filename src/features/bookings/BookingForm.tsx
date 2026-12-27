'use client';

import { useRef, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { formatShort, seatCount } from '@/lib/format';
import type { CampusEvent } from '@/lib/types';
import { useCreateBooking } from './hooks';

const schema = z.object({
  eventId: z.string().min(1, 'Choose an event.'),
  seats: z
    .string()
    .trim()
    .min(1, 'Enter how many seats you need.')
    .regex(/^[1-5]$/, 'Enter a whole number from 1 to 5.')
    .transform(Number),
});

type FieldErrors = { eventId?: string; seats?: string };

export function BookingForm({ events, defaultEventId = '' }: { events: CampusEvent[]; defaultEventId?: string }) {
  const [eventId, setEventId] = useState(events.some((e) => e.id === defaultEventId) ? defaultEventId : '');
  const [seats, setSeats] = useState('1');
  const [errors, setErrors] = useState<FieldErrors>({});
  const eventRef = useRef<HTMLSelectElement>(null);
  const seatsRef = useRef<HTMLInputElement>(null);
  const create = useCreateBooking();
  const selected = events.find((e) => e.id === eventId);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (create.isPending) return;
    create.reset();
    const result = schema.safeParse({ eventId, seats });
    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      setErrors({ eventId: fieldErrors.eventId?.[0], seats: fieldErrors.seats?.[0] });
      (fieldErrors.eventId ? eventRef : seatsRef).current?.focus();
      return;
    }
    setErrors({});
    create.mutate({ event: selected!, seats: result.data.seats }, {
      onSuccess: () => { setEventId(''); setSeats('1'); },
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Reserve seats" className="space-y-5">
      <div>
        <label htmlFor="event" className="field-label">Event</label>
        <select
          id="event" ref={eventRef} value={eventId} onChange={(e) => setEventId(e.target.value)}
          aria-invalid={!!errors.eventId} aria-describedby="event-hint" className="field"
        >
          <option value="">Choose an event</option>
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.title} ({event.seatsLeft === 0 ? 'full' : `${event.seatsLeft} left`})
            </option>
          ))}
        </select>
        <p id="event-hint" className={errors.eventId ? 'field-error' : 'field-hint'}>
          {errors.eventId ?? (selected ? `${formatShort(selected.startsAt)}, ${selected.venue}` : 'Seats left are shown beside each event.')}
        </p>
      </div>

      <div>
        <label htmlFor="seats" className="field-label">Seats</label>
        <input
          id="seats" ref={seatsRef} type="number" inputMode="numeric" min={1} max={5}
          value={seats} onChange={(e) => setSeats(e.target.value)}
          aria-invalid={!!errors.seats} aria-describedby="seats-hint" className="field max-w-28"
        />
        <p id="seats-hint" className={errors.seats ? 'field-error' : 'field-hint'}>
          {errors.seats ?? 'Up to 5 in one reservation.'}
        </p>
      </div>

      <button type="submit" disabled={create.isPending} className="button w-full">
        {create.isPending ? 'Reserving…' : 'Reserve seats'}
      </button>

      {create.isError && (
        <div role="alert" className="notice notice-error">
          <p className="font-semibold">Your seats were not reserved</p>
          <p>{create.error.message}</p>
        </div>
      )}
      {create.isSuccess && (
        <div role="status" className="notice notice-success">
          <p className="font-semibold">Reserved</p>
          <p>{seatCount(create.data.data.seats)} for {create.data.data.resource.title}.</p>
        </div>
      )}
    </form>
  );
}
