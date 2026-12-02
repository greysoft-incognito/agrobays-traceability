import { currentTranslator } from '@/i18n/language';

export function formatTime(iso: string | Date): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso;

  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function formatDay(iso: string | Date): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso;

  const t = currentTranslator();

  return `${t.list('format.days')[date.getDay()]} ${date.getDate()} ${t.list('format.months')[date.getMonth()]}`;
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
    return currentTranslator().t('format.yesterday', { time: formatTime(date) });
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
  const t = currentTranslator();

  if (hour < 12) {
    return t.t('format.morning');
  }

  return hour < 17 ? t.t('format.afternoon') : t.t('format.evening');
}
