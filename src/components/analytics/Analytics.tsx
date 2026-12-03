"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { captureAttribution } from "@/lib/attribution";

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
 */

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
  const [consent, setConsent] = useState<Consent>("unset");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setConsent(readConsent());
    setReady(true);
    captureAttribution();
  }, []);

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
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${ga4Id}', { anonymize_ip: true });
${adsId ? `gtag('config', '${adsId}');` : ""}`}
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
