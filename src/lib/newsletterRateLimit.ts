import { isIP } from "node:net";

export type RateLimitEntry = { count: number; resetAt: number };

export const MAX_RATE_LIMIT_ENTRIES = 10_000;
const CLEANUP_THRESHOLD = 1_000;
const HEADER_NAME_PATTERN = /^[a-z0-9-]+$/;

/**
 * Resolve one address only when deployment explicitly names a trusted,
 * single-value header. X-Forwarded-For is deliberately never accepted here:
 * its comma-separated chain cannot be trusted without proxy-hop configuration.
 */
export function trustedProxyAddress(request: Request, configuredHeader?: string) {
  const headerName = configuredHeader?.trim().toLowerCase();
  if (!headerName || headerName === "x-forwarded-for" || !HEADER_NAME_PATTERN.test(headerName)) return null;

  const raw = request.headers.get(headerName);
  if (!raw || raw.includes(",")) return null;

  const candidate = raw.trim();
  return candidate && isIP(candidate) ? candidate : null;
}

function earliestResetAfter(store: Map<string, RateLimitEntry>, now: number) {
  let earliest = Number.POSITIVE_INFINITY;
  for (const entry of store.values()) {
    if (entry.resetAt < earliest) earliest = entry.resetAt;
  }
  if (!Number.isFinite(earliest)) return 1;
  return Math.max(1, Math.ceil((earliest - now) / 1_000));
}

/** Remove expired entries while preserving every active counter. */
export function cleanExpiredRateLimits(store: Map<string, RateLimitEntry>, now = Date.now()) {
  if (store.size < CLEANUP_THRESHOLD) return 0;

  let removed = 0;
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) {
      store.delete(key);
      removed += 1;
    }
  }
  return removed;
}

/**
 * Return the number of seconds to retry after, or null when the request is
 * admitted. A full store fails closed for new keys instead of evicting active
 * state or clearing the map wholesale.
 */
export function rateLimitRetryAfter(
  store: Map<string, RateLimitEntry>,
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
) {
  const current = store.get(key);
  const isExpired = current ? current.resetAt <= now : false;

  if (isExpired) {
    store.delete(key);
  }

  if (!current || isExpired) {
    if (store.size >= MAX_RATE_LIMIT_ENTRIES) return earliestResetAfter(store, now);
    store.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (current.count >= limit) {
    return Math.max(1, Math.ceil((current.resetAt - now) / 1_000));
  }
  current.count += 1;
  return null;
}
