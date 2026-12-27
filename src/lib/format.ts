// A fixed time zone keeps server and browser output identical.
const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', ...options });
  return (iso: string) => formatter.format(new Date(iso));
};

export const formatDay = format({ day: 'numeric' });
export const formatMonth = format({ month: 'short' });
export const formatWeekday = format({ weekday: 'short' });
export const formatLongDate = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const formatTime = format({ hour: 'numeric', minute: '2-digit', hour12: true });
export const formatShort = format({ weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

export const seatCount = (n: number) => `${n} ${n === 1 ? 'seat' : 'seats'}`;
