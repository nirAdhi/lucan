import { getGoogleRating } from "@/lib/googleRating";

/**
 * Building blocks shared by every paid landing page (app/lp), written phone-first: most ad
 * clicks arrive on a phone, and a long page of full-width cards is a lot of thumb travel.
 *
 * On a phone:
 *  - the Google rating and four one-line reasons sit above the form, so the first screen
 *    says who this is and why before it asks anything;
 *  - prices are a row of cards you swipe sideways, with the next card peeking in;
 *  - the steps are one compact numbered timeline rather than six tall cards.
 *
 * From tablet width up each block falls back to the grid layout the pages had before.
 */

/** "4.8 on Google - 79 reviews", in one line. Text only: a landing page has no exit links. */
export async function LandingRating() {
  const rating = await getGoogleRating();
  if (!rating) return null;
  const filled = Math.max(0, Math.min(100, (rating.value / 5) * 100));

  return (
    <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-800">
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
      <span className="relative inline-block leading-none tracking-[0.08em]" aria-hidden="true">
        <span className="text-ink-200">★★★★★</span>
        <span
          className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-star"
          style={{ width: `${filled}%` }}
        >
          ★★★★★
        </span>
      </span>
      <span>
        {rating.value.toFixed(1)}
        <span className="sr-only"> out of 5</span> on Google
        <span className="font-normal text-ink-500"> &middot; {rating.count} reviews</span>
      </span>
    </p>
  );
}

/** Phone only: the reasons as one-line ticks above the form. Wider screens show the grid. */
export function HeroTicks({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-6 grid gap-2.5 sm:hidden">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-3 font-semibold text-ink-900">
          <Tick />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function Tick() {
  return (
    <span
      aria-hidden="true"
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
        <path d="M4 12.5l5.2 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

type Price = { slug: string; name: string; price: string; note?: string };

/** The two or three prices that matter most. Swiped sideways on a phone, a grid above it. */
export function PriceCards({ prices }: { prices: Price[] }) {
  if (prices.length === 0) return null;
  return (
    <>
      <ul
        className={`no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 ${
          prices.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
        }`}
      >
        {prices.map((price) => (
          <li
            key={price.slug}
            className="w-[78%] shrink-0 snap-center rounded-[var(--radius-card)] border border-ink-200 bg-white p-6 sm:w-auto"
          >
            <p className="text-sm font-semibold text-ink-500">{price.name}</p>
            <p className="mt-2 font-display text-3xl tracking-tight text-ink-900 sm:text-4xl">{price.price}</p>
            {price.note ? <p className="mt-2 text-sm text-ink-500">{price.note}</p> : null}
          </li>
        ))}
      </ul>
      {prices.length > 1 ? (
        <p aria-hidden="true" className="mt-3 text-center text-xs font-semibold text-ink-500 sm:hidden">
          Swipe for more <span className="text-brand-600">&rarr;</span>
        </p>
      ) : null}
    </>
  );
}

type Step = { title: string; body: string };

/**
 * The treatment, step by step. `pricesFor` returns the published prices that belong to a
 * step, if any; they are shown with it.
 */
export function ProcessSteps({
  steps,
  pricesFor,
}: {
  steps: readonly Step[];
  pricesFor?: (index: number) => Price[];
}) {
  const priceRows = (index: number) => {
    const rows = pricesFor?.(index) ?? [];
    if (rows.length === 0) return null;
    return (
      <dl className="mt-3 space-y-1.5 border-t border-ink-100 pt-3 text-sm sm:mt-4 sm:pt-4">
        {rows.map((price) => (
          <div key={price.slug} className="flex justify-between gap-4">
            <dt className="text-ink-500">{price.name}</dt>
            <dd className="shrink-0 font-semibold text-ink-900">{price.price}</dd>
          </div>
        ))}
      </dl>
    );
  };

  return (
    <>
      {/* Phone: one timeline. */}
      <ol className="mt-8 sm:hidden">
        {steps.map((step, index) => (
          <li key={step.title} className="relative pb-7 pl-14 last:pb-0">
            {index < steps.length - 1 ? (
              <span aria-hidden="true" className="absolute bottom-0 left-[1.1875rem] top-10 w-px bg-brand-200" />
            ) : null}
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 font-display text-lg text-white"
            >
              {index + 1}
            </span>
            <h3 className="pt-1.5 text-xl">{step.title}</h3>
            <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-600">{step.body}</p>
            {priceRows(index)}
          </li>
        ))}
      </ol>

      {/* Tablet and up: cards. */}
      <ol className="mt-8 hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="rounded-[var(--radius-card)] border border-ink-200 bg-white p-6 shadow-[var(--shadow-soft)]"
          >
            <span aria-hidden="true" className="font-display text-4xl leading-none text-brand-600">
              0{index + 1}
            </span>
            <h3 className="mt-3 text-xl">{step.title}</h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-600">{step.body}</p>
            {priceRows(index)}
          </li>
        ))}
      </ol>
    </>
  );
}
