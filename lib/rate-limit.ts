// lib/rate-limit.ts
// For multi-instance deploys on Vercel, swap this for Upstash Redis (@upstash/ratelimit).
// In-memory is fine for single-instance / preview.

const buckets = new Map<string, { count: number; resetAt: number }>();

export async function rateLimit(
  key: string,
  opts: { window: number; max: number },
): Promise<boolean> {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + opts.window * 1000 });
    return false;
  }
  bucket.count += 1;
  return bucket.count > opts.max;
}
