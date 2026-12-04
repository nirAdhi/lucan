import NextAuth from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { authConfig } from "@/auth.config";
import { findRedirect } from "@/content/redirects";

// Built from authConfig (not @/auth) deliberately - middleware runs on the Edge runtime,
// and @/auth pulls in node:crypto for the Credentials provider's authorize(), which the
// Edge runtime can't bundle. This instance only ever reads the signed session cookie
// (JWT strategy), so it never needs that provider or a database connection.
const { auth } = NextAuth(authConfig);

/**
 * Per-request Content-Security-Policy with a fresh nonce.
 *
 * `strict-dynamic` means we trust the scripts Next itself injects (which carry the nonce)
 * and anything they load, rather than trying to keep a host allowlist in sync with the
 * build output. Without a nonce the only way to run Next's inline bootstrap is
 * 'unsafe-inline', which makes the whole policy decorative.
 *
 * Known compromises, both deliberate:
 *  - style-src keeps 'unsafe-inline'. React writes inline style attributes and Next inlines
 *    critical CSS; there is no nonce path for those, and style injection is a far weaker
 *    vector than script injection.
 *  - No Trusted Types. Enforcing it would require every DOM sink in Next's runtime to be
 *    Trusted-Types-aware, which it is not - turning it on would break the app, not harden it.
 *
 * Cloudinary is allowed for media/images because the hero video is served from there
 * (content/site.ts); Google Maps is allowed as a frame source but is only ever loaded
 * after the visitor clicks "Show map" (components/sections/MapEmbed.tsx).
 */
/**
 * Where gtag.js sends Google Ads conversions. Per Google's own CSP guidance for conversion
 * tracking, plus the Irish country domain - Google routes some beacons through the
 * visitor's local TLD, and an Irish practice's visitors are in Ireland.
 */
const GOOGLE_ADS_HOSTS = [
  "https://*.google.com",
  "https://*.google.ie",
  "https://*.doubleclick.net",
  "https://*.googleadservices.com",
  "https://*.googlesyndication.com",
].join(" ");

function buildCsp(nonce: string, isDev: boolean): string {
  return [
    "default-src 'self'",
    // 'unsafe-eval' only in dev: React Refresh needs it, production never should.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https: ${isDev ? "'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    // Google Ads conversion tracking reports through image and fetch beacons to google.com,
    // the visitor's country Google domain (google.ie here) and doubleclick.net, and may
    // open a doubleclick iframe. Found the hard way: with only the GA4 hosts allowed, GA4
    // worked and every Ads conversion was silently blocked - the worst failure mode for
    // the one number a paid campaign is judged on.
    // googletagmanager.com is here as well as in connect-src: gtag.js loads a diagnostics
    // pixel from it as an <img>, which otherwise logs a CSP error on every consented visit.
    `img-src 'self' data: blob: https://res.cloudinary.com https://maps.gstatic.com https://*.googleapis.com https://*.googletagmanager.com ${GOOGLE_ADS_HOSTS}`,
    "media-src 'self' https://res.cloudinary.com",
    "font-src 'self' data:",
    // ws:/wss: in dev only, for the hot-reload socket. Chrome accepts a same-origin
    // websocket under 'self', but not if dev is proxied through a different origin - and a
    // silently dead HMR socket is a miserable thing to debug.
    `connect-src 'self' https://res.cloudinary.com https://*.google-analytics.com https://*.googletagmanager.com ${GOOGLE_ADS_HOSTS}${isDev ? " ws: wss:" : ""}`,
    "frame-src https://www.google.com https://maps.google.com https://td.doubleclick.net https://www.googletagmanager.com",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "upgrade-insecure-requests",
  ]
    .filter(Boolean)
    .join("; ");
}

function withCsp(request: NextRequest, response: NextResponse, nonce: string): NextResponse {
  const csp = buildCsp(nonce, process.env.NODE_ENV !== "production");
  // Next reads this header off the *request* to stamp its own script tags with the nonce.
  request.headers.set("x-nonce", nonce);
  request.headers.set("content-security-policy", csp);
  response.headers.set("content-security-policy", csp);
  return response;
}

/**
 * Legacy URL redirects (PRD s23, s73), the /admin auth gate (Phase 2 admin CMS), and the
 * CSP nonce.
 *
 * Redirects run before routing, so an old WordPress URL is redirected before Next has a
 * chance to 404 it.
 */
function publicRoute(request: NextRequest): NextResponse {
  const nonce = crypto.randomUUID().replace(/-/g, "");

  const rule = findRedirect(request.nextUrl.pathname);
  if (rule) {
    const url = request.nextUrl.clone();
    url.pathname = rule.to;
    // Query strings are preserved: paid traffic pointed at an old URL keeps its UTMs.
    return NextResponse.redirect(url, rule.status);
  }

  return withCsp(request, NextResponse.next({ request: { headers: request.headers } }), nonce);
}

const adminRoute = auth((request) => {
  const nonce = crypto.randomUUID().replace(/-/g, "");

  if (request.nextUrl.pathname !== "/admin/login" && !request.auth) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return withCsp(request, NextResponse.next({ request: { headers: request.headers } }), nonce);
});

/**
 * Auth.js runs for /admin only. It used to wrap every request, which meant every anonymous
 * visitor to the public site was handed two Auth.js cookies (a CSRF token and a callback
 * URL) they had no use for - cookies the cookie notice did not mention, and which also
 * stop a CDN caching the page.
 */
export default function middleware(request: NextRequest, event: Parameters<typeof adminRoute>[1]) {
  if (request.nextUrl.pathname.startsWith("/admin")) {
    return (adminRoute as unknown as (req: NextRequest, ev: typeof event) => Promise<Response> | Response)(request, event);
  }
  return publicRoute(request);
}

export const config = {
  /**
   * Skip static assets and the API. Everything else is cheap to check - the redirect
   * lookup is a Map hit.
   */
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)"],
};
