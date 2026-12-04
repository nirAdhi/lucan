"use client";

import { useRef, useState } from "react";

export type TourStop = {
  src: string;
  alt: string;
  /** Short name of the stop, shown on the chip under the picture: "Reception". */
  label?: string;
  /** One sentence shown over the picture. */
  caption?: string;
};

/**
 * A short walk through the practice, one room at a time: swipe on a phone, arrows or the
 * named stops on a desktop. It is a scroll-snap strip, so it works by touch and keyboard
 * without any script; the script only keeps the counter and the stops in step.
 *
 * Only the first picture loads with the page; the rest load when they are reached.
 */
export function PracticeTour({ stops }: { stops: TourStop[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const last = stops.length - 1;

  const go = (index: number) => {
    const el = track.current;
    if (!el) return;
    const target = Math.max(0, Math.min(last, index));
    el.scrollTo({ left: target * el.clientWidth });
  };

  const onScroll = () => {
    const el = track.current;
    if (!el || el.clientWidth === 0) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    if (index !== active) setActive(index);
  };

  const arrow =
    "flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-ink-900 shadow-md transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:opacity-0";

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="A tour of the practice"
      className="mb-6"
    >
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-ink-100">
        <ul
          ref={track}
          onScroll={onScroll}
          tabIndex={0}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-600 motion-reduce:scroll-auto"
        >
          {stops.map((stop, index) => (
            <li
              key={stop.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${stops.length}${stop.label ? `: ${stop.label}` : ""}`}
              className="relative w-full shrink-0 snap-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- practice-supplied */}
              <img
                src={stop.src}
                alt={stop.alt}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                className="aspect-[4/3] w-full object-cover sm:aspect-[16/10]"
              />
              {stop.label || stop.caption ? (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/80 via-ink-950/40 to-transparent px-5 pb-5 pt-16 text-white sm:px-7 sm:pb-6">
                  {stop.label ? (
                    <p className="font-display text-xl leading-snug sm:text-2xl">{stop.label}</p>
                  ) : null}
                  {stop.caption ? (
                    <p className="mt-1 max-w-xl text-[0.95rem] leading-relaxed text-white/90">
                      {stop.caption}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </li>
          ))}
        </ul>

        <p className="absolute left-4 top-4 rounded-full bg-ink-950/60 px-3 py-1 text-xs font-semibold tracking-wide text-white">
          {active + 1} / {stops.length}
        </p>

        {stops.length > 1 ? (
          <div className="pointer-events-none absolute inset-y-0 left-3 right-3 hidden items-center justify-between sm:flex">
            <button
              type="button"
              onClick={() => go(active - 1)}
              disabled={active === 0}
              aria-label="Previous room"
              className={`pointer-events-auto ${arrow}`}
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              disabled={active === last}
              aria-label="Next room"
              className={`pointer-events-auto ${arrow}`}
            >
              <Chevron direction="right" />
            </button>
          </div>
        ) : null}
      </div>

      {stops.length > 1 ? (
        <ul className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          {stops.map((stop, index) => (
            <li key={stop.src} className="shrink-0">
              <button
                type="button"
                onClick={() => go(index)}
                aria-current={index === active ? "true" : undefined}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                  index === active
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-ink-200 bg-white text-ink-800 hover:border-brand-600"
                }`}
              >
                {stop.label ?? `Photo ${index + 1}`}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}
