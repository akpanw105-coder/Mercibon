import { getErrorMessage } from '@/lib/errors/app-error';

/**
 * Lightweight structured logger.
 *
 * Emits single-line JSON entries so server logs stay greppable, and redacts
 * values whose keys look like credentials before anything is printed.
 * Threshold is controlled by `NEXT_PUBLIC_LOG_LEVEL`
 * (debug | info | warn | error), defaulting to `info`.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const DEFAULT_LOG_LEVEL: LogLevel = 'info';

const SENSITIVE_KEY_PATTERN = /(password|passwd|secret|token|apikey|api_key|authorization|credential|session_key|service_role)/i;

function resolveThreshold(): number {
  const configured = process.env.NEXT_PUBLIC_LOG_LEVEL;
  if (configured && configured.toLowerCase() in LOG_LEVELS) {
    return LOG_LEVELS[configured.toLowerCase() as LogLevel];
  }
  return LOG_LEVELS[DEFAULT_LOG_LEVEL];
}

function sanitizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, val]) => [
        key,
        SENSITIVE_KEY_PATTERN.test(key) ? '[REDACTED]' : sanitizeValue(val),
      ]),
    );
  }
  return value;
}

function sanitizeMeta(meta: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(meta).map(([key, val]) => [
      key,
      SENSITIVE_KEY_PATTERN.test(key) ? '[REDACTED]' : sanitizeValue(val),
    ]),
  );
}

export interface Logger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, error?: unknown, meta?: Record<string, unknown>): void;
}

export function createLogger(scope: string): Logger {
  const threshold = resolveThreshold();

  const write = (
    level: LogLevel,
    message: string,
    error: unknown = null,
    meta: Record<string, unknown> = {},
  ): void => {
    if (LOG_LEVELS[level] < threshold) {
      return;
    }

    const entry = {
      level,
      scope,
      message,
      ...(meta ? sanitizeMeta(meta) : {}),
      ...(error !== null ? { error: getErrorMessage(error) } : {}),
      timestamp: new Date().toISOString(),
    };

    const serialized = JSON.stringify(entry);
    if (level === 'error') {
      console.error(serialized);
    } else if (level === 'warn') {
      console.warn(serialized);
    } else {
      console.log(serialized);
    }
  };

  return {
    debug: (message, meta = {}) => write('debug', message, null, meta),
    info: (message, meta = {}) => write('info', message, null, meta),
    warn: (message, meta = {}) => write('warn', message, null, meta),
    error: (message, error = null, meta = {}) => write('error', message, error, meta),
  };
}

/** Application-wide logger. Feature modules should use scoped loggers. */
export const logger = createLogger('app');
