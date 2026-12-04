import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientIp, createLimiter } from "@/lib/requestGuard";

/**
 * First-party visitor counting, for /admin/analytics.
 *
 * The browser posts one small beacon per page view and per tracked action
 * (components/analytics/Analytics.tsx, lib/analytics.ts). This route decides what is kept.
 *
 * PRIVACY - the reason this needs no cookie banner:
 *  - Nothing is stored on the visitor's device: no cookie, no localStorage, no fingerprint.
 *  - No IP address and no user agent are stored. They are used once, here, to work out
 *    "mobile or desktop" and to make the `visitor` value, then discarded.
 *  - `visitor` is sha256(server secret + today's date + IP + user agent). It lets the same
 *    browser count as one visitor for one day. The date is in the hash, so tomorrow's
 *    value is unrelated to today's, and without the secret it cannot be reversed.
 *  - Query strings are dropped from paths; only utm_source/medium/campaign are kept.
 *  - A browser that sends "Do Not Track" or Global Privacy Control is not counted at all.
 *
 * ABUSE - this is a public endpoint that writes to the database, so:
 *  - Same-origin only (the Origin header must match the Host).
 *  - Every field is length-capped and the `kind` must be on the allowlist.
 *  - Obvious bots are dropped, and each visitor is capped per minute.
 *  - It never reports an error to the caller and never throws: analytics must not be able
 *    to break a page, and a failed write is not the visitor's problem.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Must match AnalyticsEvent in lib/analytics.ts, plus "pageview". */
const KINDS = new Set([
  "pageview",
  "book_click",
  "booking_started",
  "booking_completed",
  "phone_click",
  "contact_form",
  "lead_created",
  "treatment_view",
  "location_view",
]);

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|uptime|curl|wget|python-requests|facebookexternalhit|whatsapp/i;

const limiter = createLimiter({ windowMs: 60_000, max: 40 });

function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  // Control characters out, then cap the length.
  const clean = value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max);
  return clean || null;
}

/** Hostname of the referring site, or null when it is this site or not a URL. */
function referrerHost(value: unknown, ownHost: string): string | null {
  const raw = text(value, 500);
  if (!raw) return null;
  try {
    const host = new URL(raw).hostname.replace(/^www\./, "").toLowerCase();
    if (!host || host === ownHost.replace(/^www\./, "")) return null;
    return host.slice(0, 100);
  } catch {
    return null;
  }
}

function deviceFrom(userAgent: string): string {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|android/i.test(userAgent)) return "mobile";
  return "desktop";
}

const done = () => new NextResponse(null, { status: 204 });

export async function POST(request: Request) {
  try {
    const headers = request.headers;
    const host = (headers.get("x-forwarded-host") ?? headers.get("host") ?? "").split(":")[0].toLowerCase();
    const origin = headers.get("origin");
    if (!origin || !host) return done();
    try {
      if (new URL(origin).hostname.toLowerCase() !== host) return done();
    } catch {
      return done();
    }

    if (headers.get("dnt") === "1" || headers.get("sec-gpc") === "1") return done();

    const userAgent = headers.get("user-agent") ?? "";
    if (!userAgent || BOT.test(userAgent)) return done();

    const raw = await request.text();
    if (raw.length > 2000) return done();
    const body = JSON.parse(raw) as Record<string, unknown>;

    const kind = text(body.kind, 40);
    const rawPath = text(body.path, 300);
    if (!kind || !KINDS.has(kind) || !rawPath || !rawPath.startsWith("/")) return done();
    const path = rawPath.split(/[?#]/)[0].slice(0, 200);
    if (path.startsWith("/admin") || path.startsWith("/api")) return done();

    const ip = clientIp(headers);
    const day = new Date().toISOString().slice(0, 10);
    // In production AUTH_SECRET is always set (NextAuth refuses to start without it).
    const secret = process.env.AUTH_SECRET ?? "dev-only-analytics-salt";
    const visitor = createHash("sha256").update(`${secret}|${day}|${ip}|${userAgent}`).digest("hex").slice(0, 24);

    if (limiter.hit(visitor)) return done();

    await prisma.analyticsHit.create({
      data: {
        kind,
        path,
        referrer: referrerHost(body.referrer, host),
        source: text(body.source, 80)?.toLowerCase() ?? null,
        medium: text(body.medium, 80)?.toLowerCase() ?? null,
        campaign: text(body.campaign, 120) ?? null,
        device: deviceFrom(userAgent),
        visitor,
        detail: text(body.detail, 80),
      },
    });
  } catch {
    // Malformed body or the database is unreachable: drop the hit silently.
  }
  return done();
}
