import { APP_META } from '@/lib/constants/app';

/**
 * Currency formatting & parsing helpers.
 *
 * Framework-free and driven by `Intl`, so they work identically on the server
 * and in the browser. Defaults follow the application locale (`en-NG`) and
 * currency (NGN) from `APP_META`.
 */

export interface CurrencyFormatOptions {
  readonly locale?: string;
  readonly currency?: string;
  readonly minimumFractionDigits?: number;
  readonly maximumFractionDigits?: number;
}

const DEFAULT_LOCALE = APP_META.locale;
const DEFAULT_CURRENCY = APP_META.currency;

function resolveOptions(options: CurrencyFormatOptions): Intl.NumberFormatOptions {
  return {
    style: 'currency',
    currency: options.currency ?? DEFAULT_CURRENCY,
    minimumFractionDigits: options.minimumFractionDigits ?? 2,
    maximumFractionDigits: options.maximumFractionDigits ?? 2,
  };
}

/** Formats a number as currency, e.g. `₦1,500.00`. */
export function formatCurrency(value: number, options: CurrencyFormatOptions = {}): string {
  return new Intl.NumberFormat(options.locale ?? DEFAULT_LOCALE, resolveOptions(options)).format(
    value,
  );
}

/** Formats a number as compact currency, e.g. `₦1.2M`. */
export function formatCurrencyCompact(value: number, options: CurrencyFormatOptions = {}): string {
  return new Intl.NumberFormat(options.locale ?? DEFAULT_LOCALE, {
    ...resolveOptions(options),
    notation: 'compact',
    maximumFractionDigits: options.maximumFractionDigits ?? 1,
  }).format(value);
}

/**
 * Parses a human-formatted currency string back into a number, tolerating
 * symbols, separators and whitespace, e.g. `₦1,500.00` -> `1500`.
 * Returns `NaN` when the input does not contain a parseable number.
 */
export function parseCurrency(value: string): number {
  const normalized = value.replace(/[^\d.-]/g, '');
  if (normalized.length === 0) {
    return NaN;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : NaN;
}
