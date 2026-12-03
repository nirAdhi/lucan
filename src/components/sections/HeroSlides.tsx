"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { TrackedCta } from "@/components/analytics/TrackedCta";

/**
 * The rotating homepage hero: the practice first, then the treatments most people arrive
 * looking for, each with its own headline, price and way in.
 *
 * How it stays out of the way:
 *  - Every slide is in the HTML from the first byte, stacked in one grid cell. The first is
 *    the page's <h1> and is visible without JavaScript; the block is as tall as its tallest
 *    slide, so nothing below moves when the slide changes.
 *  - There is no timer. The fill inside the active chip is a CSS animation, and the next
 *    slide is shown when that animation ends. Pausing is therefore just pausing the
 *    animation - on hover, while a control has keyboard focus, or with the pause button.
 *  - With "reduce motion" set, the bar does not animate, so nothing ever advances by
 *    itself; the tabs still work.
 *  - Hidden slides are `inert`: not read out, not reachable by Tab.
 *
 * State lives in a small context because two separate parts of the hero follow it - the
 * copy on the left (HeroSlideCopy) and the chip on the corner of the video (HeroSlideBadge)
 * - and the server-rendered frame (VideoHero) sits between them.
 */

export type HeroSlide = {
  key: string;
  /** Short label for the tab under the hero. */
  tab: string;
  eyebrow: string;
  /** The headline in three parts; `accent` is set in italic teal. */
  before: string;
  accent: string;
  after: string;
  sub: string;
  /** One factual line in the pill - a price or the opening hours. */
  pill: string;
  /** Second button, beside "Book Appointment". */
  secondary: { href: string; label: string; phone?: boolean };
  /** Corner chip on the video while this slide shows. */
  badge: { label: string; value: string };
  /** Treatment slug, for click tracking. */
  treatment?: string;
};

type SlideState = {
  index: number;
  count: number;
  paused: boolean;
  userPaused: boolean;
  go: (index: number) => void;
  next: () => void;
  setHovering: (value: boolean) => void;
  togglePause: () => void;
};

const SlideContext = createContext<SlideState | null>(null);

function useSlides(): SlideState {
  const state = useContext(SlideContext);
  if (!state) throw new Error("Hero slide components must sit inside <HeroSlidesProvider>");
  return state;
}

export function HeroSlidesProvider({ count, children }: { count: number; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Do not burn through slides in a background tab.
  useEffect(() => {
    const onChange = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  const value = useMemo<SlideState>(
    () => ({
      index,
      count,
      paused: hovering || userPaused || hidden,
      userPaused,
      go: (target) => setIndex(((target % count) + count) % count),
      next: () => setIndex((current) => (current + 1) % count),
      setHovering,
      togglePause: () => setUserPaused((current) => !current),
    }),
    [index, count, hovering, userPaused, hidden],
  );

  return <SlideContext.Provider value={value}>{children}</SlideContext.Provider>;
}

export function HeroSlideCopy({
  slides,
  book,
}: {
  slides: HeroSlide[];
  book: { href: string; label: string };
}) {
  const { index, paused, userPaused, go, next, setHovering, togglePause } = useSlides();

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="The practice and its main treatments"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(index + 1);
        if (event.key === "ArrowLeft") go(index - 1);
      }}
    >
      <div className="grid">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index;
          // The first slide is the page heading; the rest are styled to match but are not
          // headings, so the page keeps exactly one <h1>.
          const Headline = slideIndex === 0 ? "h1" : "p";
          return (
            <div
              key={slide.key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} of ${slides.length}: ${slide.tab}`}
              aria-hidden={!active}
              inert={!active}
              className={[
                "col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none",
                active ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0",
              ].join(" ")}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                {slide.eyebrow}
              </p>
              <Headline className="mt-3 font-display text-[2.75rem] font-normal leading-[1.04] tracking-tight text-ink-900 sm:text-6xl lg:text-[4.25rem]">
                {slide.before}{" "}
                <em className="font-accent font-normal italic text-brand-600">{slide.accent}</em>
                {slide.after ? ` ${slide.after}` : ""}
              </Headline>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-600">{slide.sub}</p>
              <p className="mt-5 border-l-2 border-gold-500 pl-3.5 text-[0.95rem] font-semibold text-ink-900">
                {slide.pill}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <TrackedCta
                  href={book.href}
                  event="book_click"
                  location="home-hero"
                  treatment={slide.treatment}
                  variant="gold"
                  size="lg"
                >
                  {book.label} <span aria-hidden="true">&rarr;</span>
                </TrackedCta>
                {slide.secondary.phone ? (
                  <TrackedCta
                    href={slide.secondary.href}
                    event="phone_click"
                    location="home-hero"
                    variant="outline"
                    size="lg"
                    className="bg-white/70"
                  >
                    {slide.secondary.label}
                  </TrackedCta>
                ) : (
                  <a
                    href={slide.secondary.href}
                    className="inline-flex items-center gap-2 rounded-full border border-brand-700 bg-white/70 px-7 py-3.5 text-base font-semibold text-brand-800 transition-colors hover:bg-brand-50"
                  >
                    {slide.secondary.label} <span aria-hidden="true">&rarr;</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Slide picker: one chip per slide. The active chip fills from the left over the
          time its slide is shown, and the next slide follows when it is full. Chips never
          break across lines; on a narrow screen whole chips wrap to a second row. */}
      <div className="mt-10 flex flex-wrap items-center gap-2">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index;
          return (
            <button
              key={slide.key}
              type="button"
              onClick={() => go(slideIndex)}
              aria-current={active ? "true" : undefined}
              className={[
                "relative overflow-hidden whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                active
                  ? "border-brand-800 bg-brand-800 text-white"
                  : "border-ink-200 bg-white/70 text-ink-700 hover:border-brand-400 hover:text-brand-800",
              ].join(" ")}
            >
              {active ? (
                <span
                  // Keyed so the fill restarts from empty each time the slide changes.
                  key={index}
                  aria-hidden="true"
                  className="hero-progress absolute inset-0 bg-brand-600"
                  style={{ animationPlayState: paused ? "paused" : "running" }}
                  onAnimationEnd={next}
                />
              ) : null}
              <span className="relative">{slide.tab}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={togglePause}
          aria-pressed={userPaused}
          aria-label={userPaused ? "Resume changing slides" : "Pause changing slides"}
          className="flex h-[2.375rem] w-[2.375rem] shrink-0 items-center justify-center rounded-full border border-ink-200 bg-white/70 text-ink-700 transition-colors hover:border-brand-400 hover:text-brand-800 motion-reduce:hidden"
        >
          {userPaused ? (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

/** The small label on the edge of the hero video, following the active slide. */
export function HeroSlideBadge({ badges }: { badges: { label: string; value: string }[] }) {
  const { index } = useSlides();
  const badge = badges[index] ?? badges[0];

  return (
    <p
      key={index}
      className="hero-badge-in flex items-center gap-2.5 whitespace-nowrap rounded-full bg-white py-2 pl-3 pr-4 text-sm shadow-[var(--shadow-lift)]"
    >
      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-gold-500" />
      <span className="text-ink-500">{badge.label}</span>
      <span className="font-semibold text-ink-900">{badge.value}</span>
    </p>
  );
}
