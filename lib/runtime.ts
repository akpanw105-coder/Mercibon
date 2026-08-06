import { ConfigurationError } from '@/lib/errors/app-error';

/**
 * Runtime environment helpers.
 *
 * The browser / server boundary is enforced with a lightweight runtime guard
 * instead of a build-time package so that no server-only module can ever be
 * accidentally executed in the browser. This is a first line of defence; the
 * real protection is that non-`NEXT_PUBLIC_` variables are never inlined into
 * client bundles.
 */

export function isServerRuntime(): boolean {
  return typeof window === 'undefined';
}

export function isBrowserRuntime(): boolean {
  return typeof window !== 'undefined';
}

export function assertServerOnly(modulePath: string): void {
  if (isBrowserRuntime()) {
    throw new ConfigurationError(
      `Module "${modulePath}" is server-only and must never be imported from client code. ` +
        'This error was thrown because the module was executed in a browser context.',
    );
  }
}
