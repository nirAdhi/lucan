import { prisma } from "@/lib/prisma";
import { DEFAULT_SETTINGS, SETTING_KEYS, type SiteSettings } from "@/content/settings";
import { saveSettings } from "./actions";

export const dynamic = "force-dynamic";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-ink-300 bg-white px-4 py-2.5 font-mono text-sm text-ink-800 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30";
const labelClass = "block text-sm font-semibold text-ink-700";
const hintClass = "mt-1.5 text-xs leading-relaxed text-ink-400";

/**
 * Reads the raw rows rather than getSettings(): the form should show what is actually
 * stored (possibly blank), not the merged value with defaults applied, or the practice
 * cannot tell a saved value from a fallback.
 */
async function storedSettings(): Promise<Partial<SiteSettings>> {
  const rows = await prisma.siteSetting.findMany();
  const out: Partial<SiteSettings> = {};
  for (const row of rows) {
    if ((SETTING_KEYS as readonly string[]).includes(row.key)) {
      out[row.key as keyof SiteSettings] = row.value;
    }
  }
  return out;
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [stored, params] = await Promise.all([storedSettings(), searchParams]);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-ink-900">Settings</h1>
      <p className="mt-1 text-sm text-ink-500">
        Tracking IDs and contact links. Changes go live on the site immediately - no deploy.
      </p>

      {params.saved ? (
        <p className="mt-5 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800">
          Saved.
        </p>
      ) : null}

      <form action={saveSettings} className="mt-8 space-y-10">
        <fieldset className="space-y-5 rounded-[var(--radius-card)] border border-ink-200 bg-white p-6">
          <legend className="px-2 text-base font-semibold text-ink-900">Google Ads &amp; Analytics</legend>
          <p className="-mt-2 text-sm leading-relaxed text-ink-500">
            Nothing loads until the GA4 ID is set, and then only for visitors who accept the
            cookie banner. With all three filled in, every enquiry on the site - the booking
            form, the implant landing page, the enquiry bot - is reported to Google Ads as a
            conversion, so campaigns can optimise for real leads rather than clicks.
          </p>

          <div>
            <label htmlFor="ga4MeasurementId" className={labelClass}>
              GA4 Measurement ID
            </label>
            <input
              id="ga4MeasurementId"
              name="ga4MeasurementId"
              defaultValue={stored.ga4MeasurementId ?? ""}
              placeholder="G-XXXXXXXXXX"
              className={inputClass}
            />
            <p className={hintClass}>
              Google Analytics &rarr; Admin &rarr; Data streams &rarr; your web stream. Starts with
              &ldquo;G-&rdquo;.
              {DEFAULT_SETTINGS.ga4MeasurementId
                ? ` Currently falling back to ${DEFAULT_SETTINGS.ga4MeasurementId} from the server environment.`
                : ""}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="googleAdsConversionId" className={labelClass}>
                Google Ads Conversion ID
              </label>
              <input
                id="googleAdsConversionId"
                name="googleAdsConversionId"
                defaultValue={stored.googleAdsConversionId ?? ""}
                placeholder="AW-XXXXXXXXXX"
                className={inputClass}
              />
              <p className={hintClass}>
                Google Ads &rarr; Goals &rarr; Conversions &rarr; your action &rarr; Tag setup. Starts
                with &ldquo;AW-&rdquo;.
              </p>
            </div>
            <div>
              <label htmlFor="googleAdsConversionLabel" className={labelClass}>
                Conversion Label
              </label>
              <input
                id="googleAdsConversionLabel"
                name="googleAdsConversionLabel"
                defaultValue={stored.googleAdsConversionLabel ?? ""}
                placeholder="AbC-D_efGhIjKlMnOp"
                className={inputClass}
              />
              <p className={hintClass}>
                From the same Tag setup screen - the part after the slash in
                &ldquo;send_to&rdquo;. Create one conversion action called &ldquo;Lead&rdquo; and
                use its label here.
              </p>
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-5 rounded-[var(--radius-card)] border border-ink-200 bg-white p-6">
          <legend className="px-2 text-base font-semibold text-ink-900">Social &amp; messaging</legend>
          <p className="-mt-2 text-sm leading-relaxed text-ink-500">
            Each button on the site appears only when its link is set. Leave a field blank to
            hide that button.
          </p>

          <div>
            <label htmlFor="facebookUrl" className={labelClass}>
              Facebook page URL
            </label>
            <input
              id="facebookUrl"
              name="facebookUrl"
              type="url"
              defaultValue={stored.facebookUrl ?? ""}
              placeholder="https://www.facebook.com/YourPageName"
              className={inputClass}
            />
            <p className={hintClass}>
              Open your page on Facebook and copy the address bar. It must be the page itself,
              not a &ldquo;/share/&rdquo; link - those expire.
            </p>
          </div>

          <div>
            <label htmlFor="instagramUrl" className={labelClass}>
              Instagram URL
            </label>
            <input
              id="instagramUrl"
              name="instagramUrl"
              type="url"
              defaultValue={stored.instagramUrl ?? ""}
              placeholder={DEFAULT_SETTINGS.instagramUrl || "https://www.instagram.com/yourhandle"}
              className={inputClass}
            />
            <p className={hintClass}>
              {DEFAULT_SETTINGS.instagramUrl
                ? `Blank uses the built-in default: ${DEFAULT_SETTINGS.instagramUrl}`
                : "Blank hides the Instagram button."}
            </p>
          </div>

          <div>
            <label htmlFor="whatsappNumber" className={labelClass}>
              WhatsApp Business number
            </label>
            <input
              id="whatsappNumber"
              name="whatsappNumber"
              type="tel"
              defaultValue={stored.whatsappNumber ?? ""}
              placeholder="+353871234567"
              className={inputClass}
            />
            <p className={hintClass}>
              International format with the country code, e.g. +353 then the number without
              the leading 0. This must be a mobile that has WhatsApp Business installed - the
              practice landline will not work.
            </p>
          </div>
        </fieldset>

        <fieldset className="space-y-5 rounded-[var(--radius-card)] border border-ink-200 bg-white p-6">
          <legend className="px-2 text-base font-semibold text-ink-900">Google Business Profile</legend>
          <p className="-mt-2 text-sm leading-relaxed text-ink-500">
            The Business Profile is what Google ranks for &ldquo;dentist near me&rdquo; - the
            map results. Linking it here shows your live Google rating and real reviews on the
            site, and ties the website to the listing in the structured data.
          </p>
          <div>
            <label htmlFor="googlePlaceId" className={labelClass}>
              Place ID
            </label>
            <input
              id="googlePlaceId"
              name="googlePlaceId"
              defaultValue={stored.googlePlaceId ?? ""}
              placeholder="ChIJ..."
              className={inputClass}
            />
            <p className={hintClass}>
              Find it with Google&apos;s Place ID Finder (search &ldquo;place id finder&rdquo;),
              typing the practice name. Starts with &ldquo;ChIJ&rdquo;. The rating also needs
              the GOOGLE_PLACES_API_KEY set on the server - ask whoever deploys the site.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="googleRatingValue" className={labelClass}>
                Rating shown on Google
              </label>
              <input
                id="googleRatingValue"
                name="googleRatingValue"
                inputMode="decimal"
                defaultValue={stored.googleRatingValue ?? ""}
                placeholder="e.g. 4.8"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="googleRatingCount" className={labelClass}>
                Number of Google reviews
              </label>
              <input
                id="googleRatingCount"
                name="googleRatingCount"
                inputMode="numeric"
                defaultValue={stored.googleRatingCount ?? ""}
                placeholder="e.g. 79"
                className={inputClass}
              />
            </div>
          </div>
          <p className={hintClass}>
            Used only until the Place ID and API key above are connected - after that the site
            reads both from Google every day. Copy them exactly from the practice&apos;s Google
            listing and update them when they change; the site links to the listing so
            patients can check.
          </p>
        </fieldset>

        <button
          type="submit"
          className="rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-800"
        >
          Save settings
        </button>
      </form>
    </div>
  );
}
