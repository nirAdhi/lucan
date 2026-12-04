/**
 * Sends one first-party statistics beacon to /api/hit (see that route for what is kept
 * and why it needs no consent: nothing is stored on the device and nothing identifies the
 * visitor).
 *
 * sendBeacon, not fetch: it survives the page being left, which matters because the two
 * clicks worth counting most - "Book" and the phone number - both navigate away.
 */

const UTM_KEY = "ldic.attribution.v1";

type Utm = { utm_source?: string; utm_medium?: string; utm_campaign?: string; referrer?: string };

/** First-touch campaign data for this visit, as stored by lib/attribution.ts. */
function firstTouch(): Utm {
  try {
    return JSON.parse(window.sessionStorage.getItem(UTM_KEY) ?? "{}") as Utm;
  } catch {
    return {};
  }
}

export function sendHit(kind: string, detail?: string): void {
  if (typeof window === "undefined" || typeof navigator.sendBeacon !== "function") return;
  // Respect the browser's own "do not track me" settings without waiting for the server.
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === "1" || nav.globalPrivacyControl === true) return;

  try {
    const touch = firstTouch();
    const body = JSON.stringify({
      kind,
      path: window.location.pathname,
      // The site the visit came from, not the previous page on this site.
      referrer: touch.referrer ?? document.referrer,
      source: touch.utm_source,
      medium: touch.utm_medium,
      campaign: touch.utm_campaign,
      detail,
    });
    navigator.sendBeacon("/api/hit", new Blob([body], { type: "application/json" }));
  } catch {
    // Statistics are never worth an error on the page.
  }
}
