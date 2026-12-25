const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
const relativeFormat = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

type DateInput = string | number | Date | null | undefined;

const toDate = (value: DateInput): Date | null => {
  if (value === null || value === undefined || value === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** "Dec 25, 2026" */
export const formatDate = (value: DateInput): string => {
  const date = toDate(value);
  return date ? dateFormat.format(date) : '';
};

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
];

/** "3 days ago", "in 2 hours", "just now" */
export const timeAgo = (value: DateInput, now = Date.now()): string => {
  const date = toDate(value);
  if (!date) return '';
  const seconds = Math.round((date.getTime() - now) / 1000);
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relativeFormat.format(Math.trunc(seconds / size), unit);
  }
  return 'just now';
};

export const formatFileSize = (bytes?: number): string => {
  if (!bytes || bytes < 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const formatMinutes = (minutes = 0): string => {
  const total = Math.round(minutes);
  if (total < 60) return `${total}m`;
  return total % 60 ? `${Math.floor(total / 60)}h ${total % 60}m` : `${total / 60}h`;
};

/** Services throw either the API's JSON body ({ error } or { message }) or an Error. */
export const errorMessage = (error: any, fallback: string): string => error?.error || error?.message || fallback;
