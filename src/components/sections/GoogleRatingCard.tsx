import { getGoogleRating } from "@/lib/googleRating";

/**
 * The Google rating as a floating card, for the corner of the hero video.
 *
 * Shows the score, a row of stars filled to match it (4.8 fills 4.8 stars, not five), the
 * number of reviews and, when Google has returned review text, the most recent reviewer's
 * own words. The whole card links to the practice's Google listing so anyone can check it.
 *
 * Same source as GoogleRating: lib/googleRating.ts - the live figure when the Place ID and
 * API key are set, otherwise the figure the practice last confirmed (content/site.ts or
 * /admin/settings). Renders nothing if there is neither.
 */
export async function GoogleRatingCard() {
  const rating = await getGoogleRating();
  if (!rating) return null;

  const quote = rating.reviews.find((review) => review.rating >= 4 && review.text.length <= 220);
  const filled = Math.max(0, Math.min(100, (rating.value / 5) * 100));

  return (
    <a
      href={rating.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Rated ${rating.value.toFixed(1)} out of 5 from ${rating.count} Google reviews. Opens Google.`}
      className="group block w-[13.5rem] rounded-3xl bg-white p-4 shadow-[var(--shadow-lift)] ring-1 ring-ink-900/5"
    >
      <div className="flex items-center gap-3">
        <GoogleMark />
        <p className="font-display text-[2.6rem] leading-none text-ink-900">{rating.value.toFixed(1)}</p>
        <div>
          <span className="relative inline-block text-[0.95rem] leading-none tracking-[0.1em]" aria-hidden="true">
            <span className="text-ink-200">★★★★★</span>
            <span
              className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-star"
              style={{ width: `${filled}%` }}
            >
              ★★★★★
            </span>
          </span>
          <p className="mt-1 text-xs font-semibold text-brand-700">{rating.count} reviews</p>
        </div>
      </div>

      {quote ? (
        <p className="mt-3 border-t border-ink-100 pt-3 text-xs leading-relaxed text-ink-600">
          &ldquo;{quote.text}&rdquo;
          <span className="mt-1 block font-semibold text-ink-800">{quote.author}</span>
        </p>
      ) : null}

      <p className="mt-3 flex items-center justify-between border-t border-ink-100 pt-2.5 text-xs font-semibold text-ink-700">
        Read them on Google
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
          &rarr;
        </span>
      </p>
    </a>
  );
}

function GoogleMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
