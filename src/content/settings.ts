import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { site } from "@/content/site";

/**
 * Site settings the practice can change without a deploy (edited at /admin/settings).
 *
 * Everything here used to be a constant in content/site.ts or an environment variable,
 * which meant the Facebook URL, the WhatsApp number and the Google tracking IDs each
 * needed a developer and a redeploy to change. They are the things most likely to arrive
 * late or change - a new ad account, a renamed Facebook page - so they live in the
 * database with the rest of the practice-managed content.
 *
 * `site.ts` values remain the defaults: a blank setting falls back to whatever is there,
 * so Instagram keeps working before anyone has opened the settings page.
 *
 * Every consumer (the social rail, the enquiry bot, the analytics loader, the
 * Organization schema) reads through getSettings() - never the table directly - so the
 * defaults and the cache apply everywhere.
 */

export type SiteSettings = {
  /** G-XXXXXXXXXX. Analytics loads only when this is set (and the visitor consents). */
  ga4MeasurementId: string;
  /** AW-XXXXXXXXX. Loaded alongside GA4 so Google Ads can see conversions. */
  googleAdsConversionId: string;
  /** The label from the Google Ads conversion action, e.g. AbC-D_efGhIjKlMnOp. */
  googleAdsConversionLabel: string;
  facebookUrl: string;
  instagramUrl: string;
  /** E.164, e.g. +353871234567. Must be a mobile with WhatsApp Business on it. */
  whatsappNumber: string;
  /**
   * Google Business Profile Place ID (ChIJ...). Switches on the live Google rating badge,
   * the reviews section and the hasMap link in the Dentist schema. Also needs the
   * GOOGLE_PLACES_API_KEY environment variable - that one is a secret and stays out of
   * the database.
   */
  googlePlaceId: string;
  /**
   * The rating and review count as shown on the Google listing, typed in by the practice.
   * Used only while the live feed (Place ID + API key) is not connected. Strings because
   * every setting is stored as text; lib/googleRating.ts parses and range-checks them.
   */
  googleRatingValue: string;
  googleRatingCount: string;
};

export const SETTING_KEYS = [
  "ga4MeasurementId",
  "googleAdsConversionId",
  "googleAdsConversionLabel",
  "facebookUrl",
  "instagramUrl",
  "whatsappNumber",
  "googlePlaceId",
  "googleRatingValue",
  "googleRatingCount",
] as const satisfies readonly (keyof SiteSettings)[];

export const DEFAULT_SETTINGS: SiteSettings = {
  ga4MeasurementId: process.env.NEXT_PUBLIC_GA4_ID ?? "",
  googleAdsConversionId: "",
  googleAdsConversionLabel: "",
  facebookUrl: site.social.facebook,
  instagramUrl: site.social.instagram,
  whatsappNumber: site.whatsapp,
  googlePlaceId: site.googlePlaceId,
  googleRatingValue: site.googleRatingSnapshot.value ? String(site.googleRatingSnapshot.value) : "",
  googleRatingCount: site.googleRatingSnapshot.count ? String(site.googleRatingSnapshot.count) : "",
};

/**
 * Only the stored rows are cached. The defaults are merged in on every read, so changing
 * a default in site.ts takes effect straight away instead of being masked by a cache
 * entry that froze the old default into it.
 */
const loadStoredSettings = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const rows = await prisma.siteSetting.findMany();
    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
  },
  ["site-settings-stored"],
  { tags: ["settings"] },
);

/**
 * When the database last failed to answer. A failed connection takes about four seconds
 * to give up, and settings are read more than once per page, so retrying on every read
 * made every page take 4-9 seconds while Postgres was down. After a failure the defaults
 * are served straight away and the database is tried again once a minute.
 */
const RETRY_AFTER_MS = 60_000;
// On globalThis, not a module variable: in dev each route gets its own copy of this
// module, so a plain `let` made every route pay the four seconds once.
const dbState = globalThis as unknown as { settingsUnavailableSince?: number };

export async function getSettings(): Promise<SiteSettings> {
  let stored: Record<string, string> = {};
  if (Date.now() - (dbState.settingsUnavailableSince ?? 0) > RETRY_AFTER_MS) {
    try {
      stored = await loadStoredSettings();
      dbState.settingsUnavailableSince = 0;
    } catch (error) {
      // Social links and tracking IDs are not worth a 500: with the database unreachable
      // the site runs on the defaults. A throw is not cached, so it recovers by itself.
      dbState.settingsUnavailableSince = Date.now();
      console.error(
        "Site settings unavailable, using defaults for the next minute:",
        error instanceof Error ? error.message.trim() : error,
      );
    }
  }

  const merged = { ...DEFAULT_SETTINGS };
  for (const key of SETTING_KEYS) {
    const value = stored[key]?.trim();
    if (value) merged[key] = value;
  }
  return merged;
}

/**
 * The `send_to` value gtag needs for a Google Ads conversion, or "" when either half is
 * missing. Built here so the format lives in one place.
 */
export function adsSendTo(settings: Pick<SiteSettings, "googleAdsConversionId" | "googleAdsConversionLabel">): string {
  const id = settings.googleAdsConversionId.trim();
  const label = settings.googleAdsConversionLabel.trim();
  return id && label ? `${id}/${label}` : "";
}
