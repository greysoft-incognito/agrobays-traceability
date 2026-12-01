const zone = 'Africa/Lagos';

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
