"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { captureAttribution } from "@/lib/attribution";
import { sendHit } from "@/lib/beacon";

/**
 * GA4 / Google Ads loading, cookie consent and attribution capture (PRD s38, s40, s72).
 *
 * The IDs arrive as props from a server component that read /admin/settings, so this
 * component has no idea whether tracking is configured until it renders - which is the
 * point: the practice turns it on from the admin, not from a deploy.
 *
 * Consent first: gtag.js is not loaded at all until the visitor accepts. Declining stores
 * the decision so the banner does not reappear, and no analytics cookie is ever set.
 *
 * Attribution capture is separate and runs regardless, because it uses sessionStorage for
 * the visitor's own enquiry - it is not tracking, sets no cookie and leaves nothing behind
 * after the tab closes. It is what lets a booking answer "which campaign produced this?".
 *
 * The practice's own visitor statistics (/admin/analytics) are separate again: one beacon
 * per page view to /api/hit, which stores nothing on the device and nothing that identifies
 * the visitor, so it does not wait for consent. See that route for the detail.
 */

/** Fired by CookieSettingsButton to bring the banner back so a choice can be changed. */
const REOPEN_EVENT = "ldic:cookie-settings";

const CONSENT_KEY = "ldic.consent.analytics.v1";

type Consent = "granted" | "denied" | "unset";

function readConsent(): Consent {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : "unset";
  } catch {
    return "unset";
  }
}

export function Analytics({
  ga4Id,
  adsId,
  adsSendTo,
}: {
  ga4Id: string;
  /** AW-xxx. Configured alongside GA4 so Ads sees the same conversions. */
  adsId: string;
  /** "AW-xxx/label" for the Lead conversion action, or "" when not set up yet. */
  adsSendTo: string;
}) {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent>("unset");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setConsent(readConsent());
    setReady(true);
    captureAttribution();

    // Consent must be as easy to withdraw as to give: the privacy page has a button that
    // clears the stored choice and fires this event, which brings the banner back.
    const reopen = () => setConsent("unset");
    window.addEventListener(REOPEN_EVENT, reopen);
    return () => window.removeEventListener(REOPEN_EVENT, reopen);
  }, []);

  // One first-party beacon per page view. Declared after the effect above so the campaign
  // data for the visit has been captured before the first beacon reads it.
  useEffect(() => {
    sendHit("pageview");
  }, [pathname]);

  // The moment consent exists, define gtag as a queue so anything tracked while gtag.js is
  // still downloading is replayed by it, not dropped. gtag.js adopts the same dataLayer.
  useEffect(() => {
    if (consent !== "granted" || !ga4Id) return;
    window.dataLayer = window.dataLayer ?? [];
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params -- gtag.js expects the Arguments object
        window.dataLayer!.push(arguments);
      };
    }
    window.__ldicAdsSendTo = adsSendTo;
  }, [consent, ga4Id, adsSendTo]);

  function decide(next: Exclude<Consent, "unset">) {
    try {
      window.localStorage.setItem(CONSENT_KEY, next);
    } catch {
      // A visitor blocking storage simply gets asked again next visit.
    }
    setConsent(next);
  }

  // Nothing to ask and nothing to load until a GA4 ID has been entered in /admin/settings.
  if (!ga4Id) return null;

  return (
    <>
      {consent === "granted" ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
            strategy="afterInteractive"
          />
          {/* The IDs are validated when saved (admin/settings/actions.ts) AND written with
              JSON.stringify here, so they can only ever be string values, never code. */}
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', ${JSON.stringify(ga4Id)}, { anonymize_ip: true });
${adsId ? `gtag('config', ${JSON.stringify(adsId)});` : ""}`}
          </Script>
        </>
      ) : null}

      {ready && consent === "unset" ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-consent-heading"
          className="fixed inset-x-3 bottom-[5.5rem] z-50 rounded-[var(--radius-card)] border border-ink-200 bg-white p-5 shadow-[var(--shadow-lift)] sm:inset-x-auto sm:left-6 sm:max-w-sm lg:bottom-6"
        >
          <p id="cookie-consent-heading" className="font-semibold text-ink-900">
            Cookies on this site
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            We would like to use Google Analytics to understand how the site is used, which
            helps us improve it. No analytics cookies are set unless you accept.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => decide("granted")}
              className="flex-1 rounded-full bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => decide("denied")}
              className="flex-1 rounded-full border border-ink-300 px-4 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-50"
            >
              Decline
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

/**
 * "Change my cookie choice", for the privacy page. Clears the stored decision and brings
 * the banner back. Declining after having accepted takes full effect on the next page
 * load, because a script that has already loaded cannot be unloaded.
 */
export function CookieSettingsButton() {
  const [cleared, setCleared] = useState(false);

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => {
          try {
            window.localStorage.removeItem(CONSENT_KEY);
          } catch {
            // Storage blocked: there was no stored choice to clear.
          }
          window.dispatchEvent(new Event(REOPEN_EVENT));
          setCleared(true);
        }}
        className="rounded-full border border-ink-300 bg-white px-4 py-2 text-sm font-semibold text-ink-800 transition-colors hover:border-brand-400 hover:text-brand-800"
      >
        Change my cookie choice
      </button>
      {cleared ? (
        <span role="status" className="text-sm text-ink-500">
          Your previous choice has been cleared.
        </span>
      ) : null}
    </span>
  );
}
