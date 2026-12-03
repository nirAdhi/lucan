import { getSettings, type SiteSettings } from "@/content/settings";
import { site } from "@/content/site";

/**
 * The practice's Google rating (and real review quotes) - never an invented number or
 * testimonial.
 *
 * Two sources, in order:
 *  1. Live, from Google's Places API, once both the Place ID (/admin/settings) and the
 *     GOOGLE_PLACES_API_KEY env var are set. Refreshed daily. `live: true`.
 *  2. Otherwise the rating and review count the practice last read off its own Google
 *     listing (/admin/settings, default in content/site.ts). `live: false`, no review
 *     text. Also what is shown if Google's API errors, so a billing lapse or a bad key
 *     does not make the rating vanish.
 *
 * Only a live figure goes into the structured data (see forSchema below): a number typed
 * in by hand is fine to show a visitor next to a link to the listing, but search engines
 * are told only what was fetched from Google.
 */
export type GoogleReview = {
  author: string;
  rating: number;
  text: string;
  relativeTime: string;
};

export type GoogleRating = {
  value: number;
  count: number;
  url: string;
  /** Up to 5 real reviews Google returns for a place - see components/sections/GoogleReviews.tsx. */
  reviews: GoogleReview[];
  /** True when fetched from Google just now-ish; false when it is the confirmed snapshot. */
  live: boolean;
};

const listingUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.maps.query)}`;

/** The hand-confirmed figures, or null if they are blank or not believable. */
function snapshot(settings: SiteSettings): GoogleRating | null {
  const value = Number(settings.googleRatingValue);
  const count = Math.round(Number(settings.googleRatingCount));
  if (!(value >= 1 && value <= 5) || !(count >= 1)) return null;
  return { value, count, url: listingUrl, reviews: [], live: false };
}

/** For JSON-LD: the rating only when it came from Google directly. */
export function forSchema(rating: GoogleRating | null): GoogleRating | undefined {
  return rating?.live ? rating : undefined;
}

export async function getGoogleRating(): Promise<GoogleRating | null> {
  // The Place ID is entered in /admin/settings (falls back to content/site.ts), so the
  // practice can switch the rating on without a deploy. getSettings() is cached, so this
  // adds nothing to the request.
  const settings = await getSettings();
  const placeId = settings.googlePlaceId;
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const fallback = snapshot(settings);
  if (!placeId || !apiKey) return fallback;

  try {
    const params = new URLSearchParams({
      place_id: placeId,
      fields: "rating,user_ratings_total,url,reviews",
      key: apiKey,
    });
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/place/details/json?${params.toString()}`,
      { next: { revalidate: 60 * 60 * 24 } },
    );
    if (!res.ok) return fallback;

    const data = await res.json();
    if (data.status !== "OK" || typeof data.result?.rating !== "number") return fallback;

    const rawReviews: unknown[] = Array.isArray(data.result.reviews) ? data.result.reviews : [];

    const reviews: GoogleReview[] = rawReviews
      .filter((r): r is Record<string, unknown> => typeof r === "object" && r !== null)
      .map(
        (r): GoogleReview => ({
          author: typeof r.author_name === "string" ? r.author_name : "Google user",
          rating: typeof r.rating === "number" ? r.rating : 5,
          text: typeof r.text === "string" ? r.text : "",
          relativeTime:
            typeof r.relative_time_description === "string" ? r.relative_time_description : "",
        }),
      )
      .filter((r) => r.text.length > 0)
      .slice(0, 5);

    return {
      value: data.result.rating,
      count: typeof data.result.user_ratings_total === "number" ? data.result.user_ratings_total : 0,
      url: typeof data.result.url === "string" ? data.result.url : `https://search.google.com/local/writereview?placeid=${placeId}`,
      reviews,
      live: true,
    };
  } catch {
    return fallback;
  }
}
