'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { ApiError, apiFetch } from '@/lib/api';
import { getRequestContext } from '@/lib/request-context';
import { requireAccessToken } from '@/lib/token';

/** Moves a reservation forward. Returns an error message, or null when it worked. */
export async function updateStatus(_previous: string | null, form: FormData): Promise<string | null> {
  const { correlationId, log } = await getRequestContext();
  // A Server Action is a public endpoint, so it checks the role itself.
  const session = await auth();
  if (session?.user.role !== 'staff') {
    log.warn({ role: session?.user.role ?? null }, 'status change refused');
    return 'Only staff can change a reservation.';
  }
  const id = String(form.get('id'));
  const status = String(form.get('status'));
  try {
    await apiFetch(`/bookings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
      token: await requireAccessToken(),
      correlationId,
    });
  } catch (err) {
    if (!(err instanceof ApiError)) throw err;
    revalidatePath('/staff'); // someone else may have changed it, so show the current status
    return err.message;
  }
  log.info({ bookingId: id, status }, 'reservation status changed');
  revalidatePath('/staff');
  return null;
}
