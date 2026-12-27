'use client';

import { useActionState } from 'react';
import type { BookingStatus } from '@/lib/types';
import { updateStatus } from './actions';

const next: Partial<Record<BookingStatus, { status: BookingStatus; label: string }>> = {
  reserved: { status: 'confirmed', label: 'Confirm' },
  confirmed: { status: 'attended', label: 'Mark attended' },
};

export function AdvanceStatus({ id, status, title }: { id: string; status: BookingStatus; title: string }) {
  const [error, action, pending] = useActionState(updateStatus, null);
  const step = next[status];
  if (!step) return null;
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={step.status} />
      <button disabled={pending} className="button button-quiet">
        {step.label}<span className="sr-only">: {title}</span>
      </button>
      {error && <p role="alert" className="field-error max-w-56">{error}</p>}
    </form>
  );
}
