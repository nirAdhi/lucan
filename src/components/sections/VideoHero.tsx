import type { ReactNode } from "react";
import { site } from "@/content/site";
import { Container } from "@/components/ui/Layout";
import { HeroBackdrop } from "@/components/sections/HeroBackdrop";

/**
 * The outline of a tooth, in 0-1 coordinates so it scales with whatever it clips: a broad
 * crown with a shallow dip at the top, narrowing to two roots - the tooth in the practice
 * logo. Used twice below: to cut the video to shape, and as the teal line behind it.
 */
const TOOTH_PATH =
  "M0.5 0.075 C0.42 0.02 0.24 -0.01 0.13 0.06 C0.02 0.13 -0.01 0.28 0.03 0.43 " +
  "C0.07 0.57 0.12 0.66 0.15 0.79 C0.17 0.89 0.2 1 0.275 1 C0.35 1 0.36 0.87 0.395 0.77 " +
  "C0.42 0.7 0.455 0.665 0.5 0.665 C0.545 0.665 0.58 0.7 0.605 0.77 C0.64 0.87 0.65 1 0.725 1 " +
  "C0.8 1 0.83 0.89 0.85 0.79 C0.88 0.66 0.93 0.57 0.97 0.43 C1.01 0.28 0.98 0.13 0.87 0.06 " +
  "C0.76 -0.01 0.58 0.02 0.5 0.075 Z";

/**
 * Homepage hero: copy on the left, the practice footage in a tooth-shaped window on the
 * right - the shape from the practice's own logo, with a teal outline of the same tooth
 * set just behind it.
 *
 * The footage used to run full-bleed behind white text, which needed a dark scrim to stay
 * legible; in a window, the headline can be dark serif type on paper instead.
 *
 * The negative top margin pulls the section up under the floating header pill so the
 * background wash runs to the very top of the page; the matching top padding keeps the
 * content clear of it. Values track the header's height in components/layout/SiteHeader.tsx
 * - if that changes, change these too.
 *
 * `badge` sits on the tooth's left shoulder and `floating` hangs off its bottom-right,
 * bobbing gently (.hero-float in globals.css, still under reduced motion). Both are
 * optional, and the shape looks complete without them.
 */
export function VideoHero({
  children,
  badge,
  floating,
}: {
  children: ReactNode;
  badge?: ReactNode;
  floating?: ReactNode;
}) {
  return (
    <section className="hero-wash relative -mt-24 overflow-hidden">
      {/* The clip shape. Zero-size: it only defines #hero-tooth for the CSS below. */}
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <clipPath id="hero-tooth" clipPathUnits="objectBoundingBox">
            <path d={TOOTH_PATH} />
          </clipPath>
        </defs>
      </svg>

      <Container width="wide">
        <div className="grid items-center gap-14 pb-16 pt-[8.5rem] lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:pb-24 lg:pt-[10.5rem]">
          <div className="max-w-2xl">{children}</div>

          <div className="relative mx-auto w-full max-w-[20rem] sm:max-w-[25rem] lg:max-w-[30rem]">
            {/* The same tooth as a line, nudged down and right. */}
            <svg
              viewBox="0 0 1 1"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full translate-x-3.5 translate-y-3.5 overflow-visible"
            >
              <path
                d={TOOTH_PATH}
                fill="none"
                stroke="var(--color-brand-400)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* drop-shadow, not box-shadow: a box shadow would be clipped away with the box. */}
            <div className="drop-shadow-[0_22px_30px_rgb(20_24_27_/_0.18)]">
              <div
                className="relative isolate aspect-[10/11] overflow-hidden bg-brand-900"
                style={{ clipPath: "url(#hero-tooth)" }}
              >
                <HeroBackdrop
                  src={site.heroVideo.src}
                  poster={site.heroVideo.poster}
                  sizes="(min-width: 1024px) 480px, (min-width: 640px) 400px, 320px"
                />
              </div>
            </div>

            {badge ? <div className="absolute -left-3 top-[30%] sm:-left-8">{badge}</div> : null}
            {floating ? (
              <div className="hero-float absolute -bottom-4 -right-3 sm:-right-8">{floating}</div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

/** Small dark chip for the card's corner: a quiet label over one short serif line. */
export function HeroBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-brand-900 px-4 py-2.5 text-center shadow-[var(--shadow-lift)]">
      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-brand-200">{label}</p>
      <p className="font-display text-xl leading-tight text-white">{value}</p>
    </div>
  );
}
