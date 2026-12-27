import { formatDay, formatMonth, formatWeekday } from '@/lib/format';
import type { Category } from '@/lib/types';

export const categoryColor: Record<Category, string> = {
  Tech: 'bg-tech text-white',
  Culture: 'bg-culture text-white',
  Sports: 'bg-sports text-white',
  Career: 'bg-career text-ink',
  Talks: 'bg-talks text-white',
};

/** The coloured, torn-off end of a ticket: the event's date on its category colour. */
export function CategoryStub({ category, startsAt }: { category: Category; startsAt: string }) {
  return (
    <div className={`ticket-stub ${categoryColor[category]}`}>
      <span className="text-sm font-medium">{formatWeekday(startsAt)}</span>
      <span className="font-display text-4xl leading-none font-extrabold">{formatDay(startsAt)}</span>
      <span className="text-sm font-medium">{formatMonth(startsAt)}</span>
    </div>
  );
}
