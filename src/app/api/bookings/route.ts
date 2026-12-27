import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { apiFetch } from '@/lib/api';
import { route } from '@/lib/route';
import { requireAccessToken } from '@/lib/token';
import type { Booking } from '@/lib/types';

export const GET = route('GET /api/bookings', async (_req, { correlationId }) => {
  const token = await requireAccessToken();
  return NextResponse.json(await apiFetch<{ data: Booking[] }>('/bookings/mine', { token, correlationId, cache: 'no-store' }));
});

export const POST = route('POST /api/bookings', async (req, { correlationId, log }) => {
  const token = await requireAccessToken();
  const created = await apiFetch<{ data: Booking }>('/bookings', {
    method: 'POST',
    body: await req.text(),
    token,
    correlationId,
  });
  // The event page is ISR, so refresh its seat count now instead of waiting for the timer.
  revalidatePath(`/resources/${created.data.resourceId}`);
  log.info({ bookingId: created.data.id }, 'reservation created');
  return NextResponse.json(created, { status: 201 });
});
