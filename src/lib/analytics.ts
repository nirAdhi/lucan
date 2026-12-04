/**
 * Conversion tracking (PRD s39, s40, s41).
 *
 * The funnel this measures is the one in PRD s3: treatment view -> book click -> booking
 * started -> booking completed. `booking_completed` and `lead_created` are the events
 * Google Ads optimises against (PRD s41), not `book_click`.
 *
 * The IDs come from /admin/settings (content/settings.ts), not from the environment, so
 * the practice can switch on tracking - or move to a new ad account - without a deploy.
 * components/analytics/Analytics.tsx loads gtag.js with those IDs, and only after the
 * visitor accepts the cookie banner (PRD s72). Until then `window.gtag` does not exist and
 * every call here is a no-op, which is the whole consent story in one line.
 */

import { sendHit } from "@/lib/beacon";

/** The GA4 event names from PRD s40. Keeping them in a union stops silent typos. */
export type AnalyticsEvent =
  | "book_click"
  | "booking_started"
  | "booking_completed"
  | "phone_click"
  | "contact_form"
  | "lead_created"
  | "treatment_view"
  | "location_view";

/**
 * Events that count as a Google Ads conversion. Deliberately the two that mean a real
 * enquiry reached the practice - optimising for `book_click` buys clicks, not patients.
 */
const CONVERSION_EVENTS: ReadonlySet<AnalyticsEvent> = new Set(["lead_created", "booking_completed"]);

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    /** "AW-xxx/label", set by Analytics.tsx once consent is granted. Empty = not configured. */
    __ldicAdsSendTo?: string;
  }
}

/**
 * Fire an event. Safe to call from anywhere: no-ops on the server and whenever gtag has not
 * been set up (analytics not configured, or consent not given). Analytics.tsx defines
 * `window.gtag` as a queue the moment consent is granted, so calls made before gtag.js has
 * finished downloading are not lost.
 */
export function track(event: AnalyticsEvent, params: Params = {}): void {
  if (typeof window === "undefined") return;

  // The practice's own counter (/admin/analytics) gets every event, consent or not: it
  // stores nothing on the device and nothing identifying. Google only gets it below,
  // and only once the visitor has accepted the banner.
  sendHit(event, typeof params.cta_location === "string" ? params.cta_location : undefined);

  if (typeof window.gtag !== "function") return;

  const clean: Params = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) clean[key] = value;
  }

  window.gtag("event", event, clean);

  if (CONVERSION_EVENTS.has(event) && window.__ldicAdsSendTo) {
    window.gtag("event", "conversion", { send_to: window.__ldicAdsSendTo });
  }
}
