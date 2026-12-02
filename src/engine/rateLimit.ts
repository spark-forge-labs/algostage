/**
 * Tiny in-memory fixed-window rate limiter, keyed by client IP.
 * Good enough for a single Cloud Run instance; protects the Gemini quota
 * from a crowd (or a script) hammering the paid endpoints.
 */
export interface RateLimitRule {
  windowMs: number;
  max: number;
}

export function createRateLimiter(rule: RateLimitRule, now: () => number = Date.now) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return function check(key: string): { allowed: boolean; retryAfterSec: number; remaining: number } {
    const t = now();
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (v.resetAt <= t) hits.delete(k);
    }
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= t) {
      entry = { count: 0, resetAt: t + rule.windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    const allowed = entry.count <= rule.max;
    return {
      allowed,
      remaining: Math.max(0, rule.max - entry.count),
      retryAfterSec: allowed ? 0 : Math.ceil((entry.resetAt - t) / 1000),
    };
  };
}
