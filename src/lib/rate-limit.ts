import crypto from 'node:crypto';

interface BucketEntry {
  timestamps: number[];
}

const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_MAX_REQUESTS = 5;

const buckets = new Map<string, BucketEntry>();

export function hashClientIp(ip: string): string {
  const salt = process.env.RSVP_IP_SALT || 'faire-part-default-salt';
  return crypto
    .createHash('sha256')
    .update(`${salt}:${ip}`)
    .digest('hex')
    .slice(0, 32);
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'unknown';
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  maxRequests?: number,
  windowMs = DEFAULT_WINDOW_MS
): RateLimitResult {
  const envMax = Number(process.env.RSVP_RATE_LIMIT_MAX);
  const resolvedMax =
    maxRequests ??
    (Number.isFinite(envMax) && envMax > 0 ? envMax : DEFAULT_MAX_REQUESTS);

  const now = Date.now();
  const cutoff = now - windowMs;

  // Nettoyage léger si la carte grossit
  if (buckets.size > 1000) {
    buckets.forEach((entry, k) => {
      const fresh = entry.timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) {
        buckets.delete(k);
      } else {
        entry.timestamps = fresh;
      }
    });
  }

  const current = buckets.get(key) ?? { timestamps: [] };
  current.timestamps = current.timestamps.filter((t) => t > cutoff);

  if (current.timestamps.length >= resolvedMax) {
    const oldest = current.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, current);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  current.timestamps.push(now);
  buckets.set(key, current);

  return {
    allowed: true,
    remaining: Math.max(0, resolvedMax - current.timestamps.length),
    retryAfterSeconds: 0,
  };
}
