const zone = 'Africa/Lagos';

/** UTC offset of the zone dates are shown in, for turning a picked day into an instant. */
export const zoneOffset = '+01:00';

const formatters = {
  dayTime: new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: zone,
  }),
  dayDate: new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: zone,
  }),
  time: new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: zone,
  }),
  longDate: new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: zone,
  }),
  dayMonth: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: zone }),
  hour: new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: zone }),
  month: new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
};

const clean = (value: string) => value.replace(/,/g, '');

/** "Fri 15:10" */
export function dayTime(iso: string): string {
  return clean(formatters.dayTime.format(new Date(iso)));
}

/** "Fri 27 Nov, 15:10" */
export function dayDateTime(iso: string): string {
  const date = new Date(iso);

  return `${clean(formatters.dayDate.format(date))}, ${formatters.time.format(date)}`;
}

/** "Fri 27 Nov" */
export function dayDate(iso: string): string {
  return clean(formatters.dayDate.format(new Date(iso)));
}

/** "27 Nov 2026" */
export function longDate(iso: string): string {
  return formatters.longDate.format(new Date(iso));
}

/** "23 to 28 Nov 2026" */
export function weekRange(start: string, end: string): string {
  const from = new Date(`${start}T12:00:00Z`);
  const to = new Date(`${end}T12:00:00Z`);

  return `${from.getUTCDate()} to ${formatters.longDate.format(to)}`;
}

export function greeting(now = new Date()): string {
  const hour = Number(formatters.hour.format(now));

  if (hour < 12) {
    return 'Good morning';
  }

  return hour < 17 ? 'Good afternoon' : 'Good evening';
}

/** "15:10" */
export function time(iso: string): string {
  return formatters.time.format(new Date(iso));
}

/** "4be1…90c3": enough of a SHA-256 to recognise it at a glance. */
export function shortHash(hash: string): string {
  return hash.length > 12 ? `${hash.slice(0, 4)}…${hash.slice(-4)}` : hash;
}

/** "December 2026", from the first day of a month. */
export function monthName(firstDay: string): string {
  return formatters.month.format(new Date(`${firstDay.slice(0, 10)}T00:00:00Z`));
}

/** "NGN 45,000.00", or the bare number when there is no currency. */
export function money(amount: string | number, currency: string | null): string {
  const value = Number(amount);

  if (!currency) {
    return value.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency, currencyDisplay: 'code' }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

