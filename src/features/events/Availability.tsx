export function Availability({ seatsLeft, capacity }: { seatsLeft: number; capacity: number }) {
  const share = seatsLeft / capacity;
  const low = seatsLeft > 0 && share <= 0.2;
  return (
    <div>
      <p className={`text-sm font-semibold ${low ? 'text-culture' : seatsLeft === 0 ? 'text-muted' : ''}`}>
        {seatsLeft === 0 ? 'Full' : `${seatsLeft} of ${capacity} seats left`}
      </p>
      <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-mist">
        <div className={`h-full rounded-full ${low ? 'bg-culture' : 'bg-ink'}`} style={{ width: `${share * 100}%` }} />
      </div>
    </div>
  );
}
