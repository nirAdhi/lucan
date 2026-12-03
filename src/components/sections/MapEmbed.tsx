"use client";

import { site } from "@/content/site";
import { track } from "@/lib/analytics";

const mapsQuery = encodeURIComponent(site.maps.query);
const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;

/**
 * The Google Maps embed, always visible - see PracticeMap in LocationBlock.
 *
 * This used to sit behind a "Show map" button so that Google set no cookies until the
 * visitor asked. The practice wants the map on show without a click (2026-11-29), so it
 * now loads by itself. `loading="lazy"` still keeps it off the network until the visitor
 * scrolls near it, so it costs nothing on first paint. The trade-off is that Google's
 * cookies are set without consent once it does load; MapPlaceholder below is the old
 * click-to-load version, kept in case that needs to come back.
 */
export function MapEmbed() {
  return (
    <div className="relative h-[20rem] w-full lg:h-full lg:min-h-[26rem]">
      <iframe
        title={`Map showing ${site.name} in ${site.address.locality}`}
        src={`https://www.google.com/maps?q=${mapsQuery}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-0 h-full w-full border-0"
      />
      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("location_view", { cta_location: "map-directions" })}
        className="absolute bottom-3 left-3 rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-lift)] transition-colors hover:bg-brand-800"
      >
        Get directions
      </a>
    </div>
  );
}

/** The previous click-to-load version. Unused; see the note on MapEmbed. */
export function MapPlaceholder({ onShow }: { onShow: () => void }) {
  return (
    <div className="flex h-[20rem] w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-brand-50 to-brand-100 p-6 text-center lg:h-full lg:min-h-[26rem]">
      <span
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700 shadow-[var(--shadow-soft)]"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </span>

      <div>
        <p className="font-semibold text-ink-900">{site.name}</p>
        <p className="mt-1 text-sm text-ink-600">
          {site.address.street}, {site.address.locality}, {site.address.region}
        </p>
        <p className="mt-0.5 text-sm text-ink-500">{site.address.landmark}</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            onShow();
            track("location_view", { cta_location: "map-embed" });
          }}
          className="rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
        >
          Show map
        </button>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("location_view", { cta_location: "map-directions" })}
          className="rounded-full border border-brand-700 px-5 py-2.5 text-sm font-semibold text-brand-800 transition-colors hover:bg-white"
        >
          Get directions
        </a>
      </div>

      {/* Says why it isn't already there, so it doesn't read as a broken map. */}
      <p className="max-w-xs text-xs leading-relaxed text-ink-500">
        The map is not loaded until you ask for it, because Google sets cookies when it
        loads.
      </p>
    </div>
  );
}
