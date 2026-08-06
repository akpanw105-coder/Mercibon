/**
 * Search & text-normalization helpers for in-memory filtering.
 * Used by UI filters today and by service-layer fallbacks before real
 * full-text search is wired up in a later phase.
 */

/** Lowercases, trims and collapses whitespace. */
export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Splits a string into normalized search tokens. */
export function tokenize(value: string): string[] {
  return normalizeText(value).split(' ').filter(Boolean);
}

/** Escapes regular-expression special characters. */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** True when every search token appears (in order) in the haystack. */
export function matchesQuery(haystack: string, query: string): boolean {
  const tokens = tokenize(query);
  if (tokens.length === 0) {
    return true;
  }
  const normalizedHaystack = normalizeText(haystack);
  return tokens.every((token) => normalizedHaystack.includes(token));
}

/**
 * Filters a list by a query using a field selector. Fields that are not
 * strings (numbers, dates) are stringified before matching.
 */
export function filterByQuery<T>(
  items: readonly T[],
  query: string,
  selectSearchable: (item: T) => string | readonly string[],
): T[] {
  const normalized = normalizeText(query);
  if (normalized.length === 0) {
    return [...items];
  }
  return items.filter((item) => {
    const raw = selectSearchable(item);
    const fields = Array.isArray(raw) ? raw : [raw];
    return fields.some((field) => matchesQuery(String(field ?? ''), normalized));
  });
}

/** Safely stringifies any value into a searchable text fragment. */
export function toSearchable(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value);
}
