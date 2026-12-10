import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileCtaBar } from "@/components/layout/MobileCtaBar";
import { EnquiryBot } from "@/components/layout/EnquiryBot";
import { SocialRail } from "@/components/layout/SocialRail";
import { Analytics } from "@/components/analytics/Analytics";
import { JsonLd } from "@/components/ui/Layout";
import { practiceSchema, websiteSchema } from "@/lib/schema";
import { forSchema, getGoogleRating } from "@/lib/googleRating";
import { adsSendTo, getSettings } from "@/content/settings";

// Team, pricing and case-study content now comes from Postgres (Phase 2 admin CMS), which
// isn't reachable during `docker build` - so this whole segment renders per-request rather
// than being statically generated at build time. Reads still go through `unstable_cache`
// (see content/team.ts, content/pricing.ts, content/caseStudies.ts), tagged and invalidated
// by the admin's Server Actions, so this doesn't mean hitting Postgres on every request.
export const dynamic = "force-dynamic";

/** Public-site chrome (everything /admin/* deliberately does not get). */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [rating, settings] = await Promise.all([getGoogleRating(), getSettings()]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <SiteHeader />

      {/* The space that clears the fixed mobile CTA bar is on the footer, not here: on
          <main> it showed as an empty band between the last section and the footer. */}
      <main id="main" className="flex-1">
        {children}
      </main>

      <SiteFooter />
      <MobileCtaBar />
      <SocialRail
        facebook={settings.facebookUrl}
        instagram={settings.instagramUrl}
        whatsapp={settings.whatsappNumber}
      />
      <EnquiryBot whatsapp={settings.whatsappNumber} />
      <Analytics
        ga4Id={settings.ga4MeasurementId}
        adsId={settings.googleAdsConversionId}
        adsSendTo={adsSendTo(settings)}
      />

      <JsonLd
        data={[
          practiceSchema(forSchema(rating), {
            facebook: settings.facebookUrl,
            instagram: settings.instagramUrl,
            googlePlaceId: settings.googlePlaceId,
          }),
          websiteSchema(),
        ]}
      />
    </>
  );
}
