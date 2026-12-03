import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@/components/analytics/Analytics";
import { adsSendTo, getSettings } from "@/content/settings";

/**
 * Layout for paid-traffic landing pages.
 *
 * Deliberately NOT inside the (site) route group: these pages carry no main navigation and
 * no site footer, because every link out of a landing page is a way to lose a click you
 * have already paid for. The only navigation offered is the practice's phone number and
 * the page's own call to action.
 *
 * noindex is set here rather than per page. A landing page competes with the real treatment
 * page (/treatments/dental-implants) for the same keywords, and letting Google choose
 * between them is how a practice ends up ranking its ad copy instead of its clinical page.
 * `follow` is kept so the links to the privacy notice still pass normally.
 *
 * Analytics is mounted here, not inherited: a landing page outside the (site) group would
 * otherwise have no tracking at all, which on the one page that exists to be measured is
 * the worst possible place to forget it.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

// Settings come from Postgres, which is not reachable at build time.
export const dynamic = "force-dynamic";

export default async function LandingLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      {children}
      <Analytics
        ga4Id={settings.ga4MeasurementId}
        adsId={settings.googleAdsConversionId}
        adsSendTo={adsSendTo(settings)}
      />
    </div>
  );
}
