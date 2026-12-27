'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Booking, CampusEvent, Page } from '@/lib/types';

const bookingsKey = ['bookings', 'mine'];
const eventsKey = ['events', 'options'];

export class RequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init).catch(() => {
    throw new RequestError(0, 'Could not reach the server. Check your connection and try again.');
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new RequestError(res.status, body?.error?.message ?? 'Something went wrong. Try again.');
  return body as T;
}

export const useMyBookings = () =>
  useQuery({
    queryKey: bookingsKey,
    queryFn: async () => (await request<{ data: Booking[] }>('/api/bookings')).data,
  });

export const useEventOptions = () =>
  useQuery({
    queryKey: eventsKey,
    queryFn: async () => (await request<Page<CampusEvent>>('/api/resources')).data,
  });

export const OPTIMISTIC_PREFIX = 'saving-';

type NewBooking = { event: CampusEvent; seats: number };

export function useCreateBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ event, seats }: NewBooking) =>
      request<{ data: Booking }>('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ resourceId: event.id, seats }),
      }),
    onMutate: async ({ event, seats }) => {
      await client.cancelQueries({ queryKey: bookingsKey });
      const previous = client.getQueryData<Booking[]>(bookingsKey);
      const optimistic: Booking = {
        id: `${OPTIMISTIC_PREFIX}${event.id}`,
        resourceId: event.id,
        seats,
        status: 'reserved',
        createdAt: new Date().toISOString(),
        user: { id: '', name: '' },
        resource: event,
      };
      client.setQueryData<Booking[]>(bookingsKey, [optimistic, ...(previous ?? [])]);
      return { previous };
    },
    onError: (_err, _vars, context) => {
      client.setQueryData(bookingsKey, context?.previous);
    },
    // The server is the source of truth for the list and for the seats that remain.
    onSettled: () => Promise.all([
      client.invalidateQueries({ queryKey: bookingsKey }),
      client.invalidateQueries({ queryKey: eventsKey }),
    ]),
  });
}
