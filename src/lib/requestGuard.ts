/**
 * Shared defences for the public endpoints and the admin login: who is calling, and how
 * often.
 */

/**
 * The caller's IP address, taken from headers a proxy sets rather than ones a caller can
 * simply type.
 *
 * `X-Forwarded-For` is a list the client can start with any value it likes; each proxy on
 * the way appends the address it actually saw. So the FIRST entry is attacker-controlled
 * (the old code used it, which let a script dodge every rate limit by sending a new fake
 * value each time) and the LAST entry is the one written by the proxy nearest this server.
 *
 * Order: Cloudflare's own header (the site sits behind Cloudflare), then the usual
 * single-proxy header, then the last X-Forwarded-For hop.
 *
 * This is only as trustworthy as the network in front of the app: if the container's port
 * is reachable directly from the internet, every one of these headers can be forged. Keep
 * port 3000 private to the proxy.
 */
export function clientIp(headers: Headers): string {
  const direct = headers.get("cf-connecting-ip") ?? headers.get("x-real-ip");
  if (direct?.trim()) return direct.trim().slice(0, 64);

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",").map((hop) => hop.trim()).filter(Boolean);
    const last = hops[hops.length - 1];
    if (last) return last.slice(0, 64);
  }
  return "unknown";
}

/**
 * A fixed-window counter, per key, held in this process's memory.
 *
 * Bounded: once `maxKeys` distinct keys are being tracked, expired ones are swept and, if
 * it is still full, the oldest are dropped. Without that a flood of made-up keys grows the
 * map until the server runs out of memory - which is itself the attack.
 *
 * Per process, so it resets on restart and is not shared between instances. That is the
 * right size for one container; a multi-instance deployment needs a shared store.
 */
export function createLimiter({ windowMs, max, maxKeys = 5000 }: { windowMs: number; max: number; maxKeys?: number }) {
  const entries = new Map<string, { count: number; resetAt: number }>();

  function sweep(now: number) {
    for (const [key, value] of entries) if (now > value.resetAt) entries.delete(key);
    // Map keeps insertion order, so the first keys are the oldest.
    for (const key of entries.keys()) {
      if (entries.size <= maxKeys) break;
      entries.delete(key);
    }
  }

  return {
    /** Counts one attempt for `key`. True when that takes it over the limit. */
    hit(key: string): boolean {
      const now = Date.now();
      const entry = entries.get(key);
      if (!entry || now > entry.resetAt) {
        if (entries.size >= maxKeys) sweep(now);
        entries.set(key, { count: 1, resetAt: now + windowMs });
        return 1 > max;
      }
      entry.count += 1;
      return entry.count > max;
    },
    /** True when `key` is already over the limit, without counting another attempt. */
    blocked(key: string): boolean {
      const entry = entries.get(key);
      return Boolean(entry && Date.now() <= entry.resetAt && entry.count > max);
    },
    reset(key: string): void {
      entries.delete(key);
    },
  };
}
