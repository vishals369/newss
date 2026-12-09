import type { createClient } from 'redis';

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until the window resets. */
  retryAfter: number;
}

export interface RateLimiter {
  /** Counts one hit against `key`; fixed window of `windowSeconds`. */
  hit(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult>;
}

type RedisClient = ReturnType<typeof createClient>;

/** Fixed-window limiter on Redis 8 (node-redis): INCR + EXPIRE NX + TTL in one MULTI. */
export function createRedisRateLimiter(redis: RedisClient, prefix = 'rl:'): RateLimiter {
  return {
    async hit(key, limit, windowSeconds) {
      const fullKey = `${prefix}${key}`;
      const [count, , ttl] = (await redis.multi().incr(fullKey).expire(fullKey, windowSeconds, 'NX').ttl(fullKey).exec()) as unknown as [
        number,
        number,
        number,
      ];
      return { allowed: count <= limit, retryAfter: ttl > 0 ? ttl : windowSeconds };
    },
  };
}

/** In-memory limiter for tests and local development without Redis. */
export function createMemoryRateLimiter(now: () => number = Date.now): RateLimiter {
  const windows = new Map<string, { count: number; resetAt: number }>();
  return {
    async hit(key, limit, windowSeconds) {
      const t = now();
      const current = windows.get(key);
      const entry = current && current.resetAt > t ? current : { count: 0, resetAt: t + windowSeconds * 1000 };
      entry.count += 1;
      windows.set(key, entry);
      return { allowed: entry.count <= limit, retryAfter: Math.ceil((entry.resetAt - t) / 1000) };
    },
  };
}
