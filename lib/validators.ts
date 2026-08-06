import { ValidationError } from '@/lib/errors/app-error';
import { EMAIL_MAX_LENGTH, PHONE_MAX_LENGTH } from '@/lib/constants/app';

/**
 * Validation helpers: TypeScript type guards plus small format validators.
 * Guards narrow types without casting; `assert*` variants throw a descriptive
 * `ValidationError` when the value fails.
 */

export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isNumber(value: unknown): value is number {
  return typeof value === 'number';
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function isInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value);
}

export function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

export function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

export function isArrayOf<T>(
  value: unknown,
  guard: (item: unknown) => item is T,
): value is T[] {
  return Array.isArray(value) && value.every(guard);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isOneOf<T extends string>(value: unknown, options: readonly T[]): value is T {
  return typeof value === 'string' && (options as readonly string[]).includes(value);
}

export function hasLengthBetween(value: string, min: number, max: number): boolean {
  return value.length >= min && value.length <= max;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function isEmail(value: string): boolean {
  if (value.length > EMAIL_MAX_LENGTH) {
    return false;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Nigerian phone numbers: `08031234567`, `+2348031234567` or `2348031234567`. */
export function isNigeriaPhoneNumber(value: string): boolean {
  if (value.length > PHONE_MAX_LENGTH) {
    return false;
  }
  return /^(\+?234|0)[789][01]\d{8}$/.test(value.replace(/[\s-]/g, ''));
}

export function assertNonEmptyString(value: unknown, field = 'value'): string {
  if (!isNonEmptyString(value)) {
    throw new ValidationError(`"${field}" must be a non-empty string.`);
  }
  return value;
}

export function assertFiniteNumber(value: unknown, field = 'value'): number {
  if (!isFiniteNumber(value)) {
    throw new ValidationError(`"${field}" must be a finite number.`);
  }
  return value;
}

export function assertOneOf<T extends string>(
  value: unknown,
  options: readonly T[],
  field = 'value',
): T {
  if (!isOneOf(value, options)) {
    throw new ValidationError(`"${field}" must be one of: ${options.join(', ')}.`);
  }
  return value;
}
