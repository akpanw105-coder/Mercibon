/**
 * Shared application constants.
 *
 * Keep every hardcoded value that is reused across the system here so future
 * phases reference a single source of truth instead of duplicating literals.
 */

export const APP_META = {
  name: 'RBMS',
  systemTitle: 'Retail Business Management System',
  currency: 'NGN',
  currencySymbol: '₦',
  locale: 'en-NG',
  timeZone: 'Africa/Lagos',
} as const;

export const PAGINATION_DEFAULTS = {
  page: 1,
  pageSize: 20,
  maxPageSize: 100,
} as const;

export const SORT_ORDERS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export type SortOrder = (typeof SORT_ORDERS)[keyof typeof SORT_ORDERS];

export const UUID_LENGTH = 36;

export const EMAIL_MAX_LENGTH = 254;
export const PHONE_MAX_LENGTH = 20;
