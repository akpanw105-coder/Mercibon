import { EnvironmentError } from '@/lib/errors/app-error';

/**
 * Environment access & validation.
 *
 * IMPORTANT: This module is CLIENT-SAFE. It must only ever read variables
 * that are safe to expose in the browser bundle (`NEXT_PUBLIC_*`). Server-only
 * secrets such as `SUPABASE_SERVICE_ROLE_KEY` live exclusively behind the
 * server-only guards in `lib/supabase/admin.ts`.
 *
 * Validation is lazy and cached, so it can be imported by any client without
 * throwing at build time, while still failing fast with a descriptive error on
 * first access when a required variable is missing.
 */

export interface PublicEnv {
  readonly NEXT_PUBLIC_SUPABASE_URL: string;
  readonly NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
}

const REQUIRED_PUBLIC_ENV_VARS = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
] as const;

let cachedEnv: PublicEnv | null = null;

function readRawEnv(): Partial<Record<(typeof REQUIRED_PUBLIC_ENV_VARS)[number], string | undefined>> {
  return {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

function assertValidPublicEnv(): PublicEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  const raw = readRawEnv();

  const missing = REQUIRED_PUBLIC_ENV_VARS.filter((name) => {
    const value = raw[name];
    return typeof value !== 'string' || value.trim().length === 0;
  });

  if (missing.length > 0) {
    throw new EnvironmentError(
      `Missing required environment variable${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}. ` +
        'Add the missing variables to your .env.local file and restart the development server.',
      { code: 'ENV_MISSING' },
    );
  }

  const rawUrl = raw.NEXT_PUBLIC_SUPABASE_URL as string;
  const rawKey = raw.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new EnvironmentError(
      'Invalid environment variable "NEXT_PUBLIC_SUPABASE_URL": expected a valid URL.',
      { code: 'ENV_INVALID', details: { key: 'NEXT_PUBLIC_SUPABASE_URL' } },
    );
  }

  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    throw new EnvironmentError(
      'Invalid environment variable "NEXT_PUBLIC_SUPABASE_URL": must use the http or https protocol.',
      { code: 'ENV_INVALID', details: { key: 'NEXT_PUBLIC_SUPABASE_URL' } },
    );
  }

  cachedEnv = {
    NEXT_PUBLIC_SUPABASE_URL: rawUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: rawKey,
  };

  return cachedEnv;
}

/**
 * Validates and returns the full public environment. Throws a descriptive
 * `EnvironmentError` when a required variable is missing or invalid.
 */
export function getPublicEnv(): PublicEnv {
  return assertValidPublicEnv();
}

/**
 * Typed, lazily validated accessors. Prefer `env` over touching
 * `process.env` directly anywhere in the application.
 */
export const env: PublicEnv = {
  get NEXT_PUBLIC_SUPABASE_URL() {
    return assertValidPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  },
  get NEXT_PUBLIC_SUPABASE_ANON_KEY() {
    return assertValidPublicEnv().NEXT_PUBLIC_SUPABASE_ANON_KEY;
  },
};
