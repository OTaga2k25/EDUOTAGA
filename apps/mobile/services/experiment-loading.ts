// Pure loading-state decisions, shared by the screen and regression tests.
export const SIMULATION_LOAD_TIMEOUT_MS = 20_000;

export function experimentLoadState(slug: string, hasData: boolean, pending: boolean, fetching: boolean, paused: boolean, failed: boolean): 'invalid' | 'ready' | 'offline' | 'loading' | 'error' | 'missing' {
  if (!slug) return 'invalid';
  if (hasData) return 'ready';
  if (paused) return 'offline';
  if (pending && fetching) return 'loading';
  if (failed) return 'error';
  return 'missing';
}

export function resolveSimulationUrl(base: string, path: string | undefined): string | null {
  if (!path || typeof path !== 'string') return null;
  const value = path.trim();
  if (/^https?:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(value)) return value;
  if (!value.startsWith('/') || value.startsWith('//') || /[\s\\]/.test(value)) return null;
  const origin = base.replace(/\/+$/, '');
  return /^https?:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(origin) ? origin + value : null;
}

export function isNotFound(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { status?: number; code?: string; response?: { status?: number } };
  return e.status === 404 || e.response?.status === 404 || e.code === 'not_found';
}

/** Match the exact HTTPS company host without relying on a native URL polyfill. */
export function isCompanyLink(value: string): boolean {
  return /^https:\/\/(?:www\.)?otaga\.in(?::443)?(?:[/?#][^\s\\]*)?$/i.test(value);
}

/** Allow HTTP(S) browser destinations, excluding credentials and malformed hosts. */
export function isBrowserLink(value: string): boolean {
  return /^https?:\/\/(?:[a-z0-9-]+\.)+[a-z0-9-]+(?::\d{1,5})?(?:[/?#][^\s\\]*)?$/i.test(value);
}
