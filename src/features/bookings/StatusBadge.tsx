import type { BookingStatus } from '@/lib/types';

const styles: Record<BookingStatus, [label: string, className: string]> = {
  reserved: ['Reserved', 'bg-amber-soft text-amber-ink'],
  confirmed: ['Confirmed', 'bg-sports-soft text-sports'],
  attended: ['Attended', 'bg-mist text-ink'],
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const [label, className] = styles[status];
  return <span className={`rounded-md px-2.5 py-1 text-sm font-semibold ${className}`}>{label}</span>;
}
