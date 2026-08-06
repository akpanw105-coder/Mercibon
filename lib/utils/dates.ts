import { ValidationError } from '@/lib/errors/app-error';
import { APP_META } from '@/lib/constants/app';

/**
 * Date & time helpers.
 *
 * Framework-free, driven by `Intl`, and timezone-aware via `APP_META`. Inputs
 * are `Date`, ISO string or epoch milliseconds; invalid inputs throw a
 * descriptive `ValidationError` rather than silently producing garbage.
 */

export type DateInput = Date | string | number;

export interface DateFormatOptions {
  readonly locale?: string;
  readonly timeZone?: string;
}

function resolveDate(value: DateInput): Date {
  if (value instanceof Date) {
    return value;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ValidationError(`"${String(value)}" is not a valid date value.`);
  }
  return date;
}

export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

/** Formats a date, e.g. `4 Aug 2026`. */
export function formatDate(value: DateInput, options: DateFormatOptions = {}): string {
  return new Intl.DateTimeFormat(options.locale ?? APP_META.locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: options.timeZone ?? APP_META.timeZone,
  }).format(resolveDate(value));
}

/** Formats a date and time, e.g. `4 Aug 2026, 14:30`. */
export function formatDateTime(value: DateInput, options: DateFormatOptions = {}): string {
  return new Intl.DateTimeFormat(options.locale ?? APP_META.locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: options.timeZone ?? APP_META.timeZone,
  }).format(resolveDate(value));
}

/** Formats a time only, e.g. `14:30`. */
export function formatTime(value: DateInput, options: DateFormatOptions = {}): string {
  return new Intl.DateTimeFormat(options.locale ?? APP_META.locale, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: options.timeZone ?? APP_META.timeZone,
  }).format(resolveDate(value));
}

/** Formats a date as a UTC-independent `YYYY-MM-DD` string. */
export function toIsoDate(value: DateInput): string {
  const date = resolveDate(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Formats a date for an `<input type="date">` value. */
export function toDateInputValue(value: DateInput): string {
  return toIsoDate(value);
}

/** Returns a new `Date` at 00:00:00.000 of the given day. */
export function startOfDay(value: DateInput): Date {
  const date = resolveDate(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Returns a new `Date` at 23:59:59.999 of the given day. */
export function endOfDay(value: DateInput): Date {
  const date = resolveDate(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

/** Returns a new `Date` shifted by a number of days (may be negative). */
export function addDays(value: DateInput, days: number): Date {
  const date = resolveDate(value);
  const shifted = new Date(date);
  shifted.setDate(shifted.getDate() + days);
  return shifted;
}

/** True when both values fall on the same calendar day. */
export function isSameDay(a: DateInput, b: DateInput): boolean {
  const first = resolveDate(a);
  const second = resolveDate(b);
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}
