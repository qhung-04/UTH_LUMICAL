import { createHash } from "node:crypto";
import { isIP } from "node:net";

export type AuthRateLimitEntry = { count: number; resetAt: number };

export const MAX_AUTH_RATE_LIMIT_ENTRIES = 10_000;
const CLEANUP_THRESHOLD = 1_000;
const HEADER_NAME_PATTERN = /^[a-z0-9-]+$/;

const globalForAuthRateLimit = globalThis as unknown as {
  authRateLimits?: Map<string, AuthRateLimitEntry>;
};

export const authRateLimits =
  globalForAuthRateLimit.authRateLimits ?? new Map<string, AuthRateLimitEntry>();
globalForAuthRateLimit.authRateLimits = authRateLimits;

export function authRateLimitKey(namespace: string, value: string) {
  return createHash("sha256").update(namespace).update("\0").update(value).digest("hex");
}

export function trustedAuthClientAddress(request: Request, configuredHeader?: string) {
  const headerName = configuredHeader?.trim().toLowerCase();
  if (!headerName || headerName === "x-forwarded-for" || !HEADER_NAME_PATTERN.test(headerName)) return null;

  const raw = request.headers.get(headerName);
  if (!raw || raw.includes(",")) return null;

  const candidate = raw.trim();
  return candidate && isIP(candidate) ? candidate : null;
}

function earliestRetryAfter(store: Map<string, AuthRateLimitEntry>, now: number) {
  let earliest = Number.POSITIVE_INFINITY;
  for (const entry of store.values()) {
    if (entry.resetAt < earliest) earliest = entry.resetAt;
  }
  if (!Number.isFinite(earliest)) return 1;
  return Math.max(1, Math.ceil((earliest - now) / 1_000));
}

export function cleanExpiredAuthRateLimits(
  store: Map<string, AuthRateLimitEntry>,
  now = Date.now(),
) {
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

export function authRateLimitRetryAfter(
  store: Map<string, AuthRateLimitEntry>,
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
) {
  const current = store.get(key);
  const expired = current ? current.resetAt <= now : false;
  if (expired) store.delete(key);

  if (!current || expired) {
    if (store.size >= MAX_AUTH_RATE_LIMIT_ENTRIES) return earliestRetryAfter(store, now);
    store.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (current.count >= limit) {
    return Math.max(1, Math.ceil((current.resetAt - now) / 1_000));
  }
  current.count += 1;
  return null;
}
