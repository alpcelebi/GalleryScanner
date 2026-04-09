import { interpolate } from '../i18n/i18n';

export function nowISO(): string {
  return new Date().toISOString();
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
}

export function timeAgo(
  iso: string,
  timeTranslations: {
    justNow: string;
    minutesAgo: string;
    hoursAgo: string;
    daysAgo: string;
  }
): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) {
    return timeTranslations.justNow;
  }

  if (minutes < 60) {
    return interpolate(timeTranslations.minutesAgo, { count: minutes });
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return interpolate(timeTranslations.hoursAgo, { count: hours });
  }

  const days = Math.floor(hours / 24);
  return interpolate(timeTranslations.daysAgo, { count: days });
}
