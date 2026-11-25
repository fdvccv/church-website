import "server-only";

/**
 * Fixed-window, in-memory rate limiter. Effective on a single server instance
 * (e.g. `next start`, a VPS, or a warm serverless instance). For multi-region
 * serverless deployments, swap in a shared store such as Upstash Redis;
 * see docs/DEPLOYMENT.md.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit = 5, windowMs = 10 * 60_000): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.resetAt < now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  b.count++;
  return b.count > limit ? { ok: false, retryAfter: Math.ceil((b.resetAt - now) / 1000) } : { ok: true, retryAfter: 0 };
}

export function _resetRateLimits() {
  buckets.clear();
}
