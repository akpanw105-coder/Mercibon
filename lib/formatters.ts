/**
 * Formatting helpers for NGN currency and dates.
 *
 * All helpers are null-safe: invalid input returns the provided fallback
 * instead of throwing, so they are safe to use directly in UI renders.
 */

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const COMPACT_CURRENCY_FORMATTER = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const DATE_FORMATTER = new Intl.DateTimeFormat('en-NG', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-NG', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const TIME_FORMATTER = new Intl.DateTimeFormat('en-NG', {
  hour: '2-digit',
  minute: '2-digit',
});

function toDate(value: Date | string | number | null | undefined): Date | null {
  if (value === null || value === undefined) {
    return null;
  }
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Formats a number as NGN currency, e.g. `₦1,250.00`. */
export function formatCurrency(amount: number, fallback = '₦0'): string {
  if (!Number.isFinite(amount)) {
    return fallback;
  }
  return CURRENCY_FORMATTER.format(amount);
}

/** Formats a number as compact NGN currency, e.g. `₦1.2M`. */
export function formatCurrencyCompact(amount: number, fallback = '₦0'): string {
  if (!Number.isFinite(amount)) {
    return fallback;
  }
  return COMPACT_CURRENCY_FORMATTER.format(amount);
}

/** Formats a date as `12 Aug 2026`. */
export function formatDate(
  value: Date | string | number | null | undefined,
  fallback = '—',
): string {
  const date = toDate(value);
  return date ? DATE_FORMATTER.format(date) : fallback;
}

/** Formats a date with time as `12 Aug 2026, 09:30`. */
export function formatDateTime(
  value: Date | string | number | null | undefined,
  fallback = '—',
): string {
  const date = toDate(value);
  return date ? DATE_TIME_FORMATTER.format(date) : fallback;
}

/** Formats a time only, e.g. `09:30`. */
export function formatTime(
  value: Date | string | number | null | undefined,
  fallback = '—',
): string {
  const date = toDate(value);
  return date ? TIME_FORMATTER.format(date) : fallback;
}

/** Returns a human relative label such as `2 days ago` or `in 3 days`. */
export function formatRelativeTime(
  value: Date | string | number | null | undefined,
  fallback = '—',
): string {
  const date = toDate(value);
  if (!date) {
    return fallback;
  }

  const diffMs = date.getTime() - Date.now();
  const absMs = Math.abs(diffMs);
  const minutes = Math.round(absMs / 60_000);
  const hours = Math.round(absMs / 3_600_000);
  const days = Math.round(absMs / 86_400_000);

  const suffix = diffMs < 0 ? 'ago' : 'from now';

  if (minutes < 1) {
    return 'just now';
  }
  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? '' : 's'} ${suffix}`;
  }
  if (hours < 24) {
    return `${hours} hour${hours === 1 ? '' : 's'} ${suffix}`;
  }
  return `${days} day${days === 1 ? '' : 's'} ${suffix}`;
}

/** Serializes a date to an ISO-8601 UTC string, or null for invalid input. */
export function toIsoString(value: Date | string | number | null | undefined): string | null {
  const date = toDate(value);
  return date ? date.toISOString() : null;
}

/** Formats an ISO date string using the application locale/timezone. */
export function fromIsoString(value: string): Date | null {
  return toDate(value);
}
