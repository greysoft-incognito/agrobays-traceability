const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatTime(iso: string | Date): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso;

  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function formatDay(iso: string | Date): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso;

  return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`;
}

export function formatDayTime(iso: string | Date): string {
  return `${formatDay(iso)} · ${formatTime(iso)}`;
}

/** "16:30", "16:30 yesterday" or "Thu 26 Nov · 16:30" depending on how long ago. */
export function formatRelative(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dayMs = 86_400_000;

  if (date.getTime() >= startOfToday) {
    return formatTime(date);
  }

  if (date.getTime() >= startOfToday - dayMs) {
    return `${formatTime(date)} yesterday`;
  }

  return formatDayTime(date);
}

export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString('en-NG');
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\s+/g, '');

  if (digits.length < 8) {
    return phone;
  }

  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ••• ${digits.slice(-4)}`;
}

export function greeting(now: Date = new Date()): string {
  const hour = now.getHours();

  if (hour < 12) {
    return 'Good morning';
  }

  return hour < 17 ? 'Good afternoon' : 'Good evening';
}
