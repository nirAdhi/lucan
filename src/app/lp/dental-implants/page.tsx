import type { Metadata } from "next";
import { site } from "@/content/site";
import { getTreatment } from "@/content/treatments";
import { getPrices, pricingDisclaimer, pricingLastUpdated } from "@/content/pricing";
import { getTeamForTreatment } from "@/content/team";
import { getCaseStudiesForTreatment } from "@/content/caseStudies";
import { getTestimonialsForTreatment } from "@/content/testimonials";
import { Container, Section, SectionHeading } from "@/components/ui/Layout";
import { FaqList } from "@/components/ui/Faq";
import { PriceTable } from "@/components/ui/PriceTable";
import { initials } from "@/lib/initials";
import {
  LandingFooter,
  LandingHeader,
  LandingStickyBar,
} from "@/components/lp/LandingChrome";
import { ImplantQuiz } from "@/components/lp/ImplantQuiz";
import { EasyToReach } from "@/components/sections/EasyToReach";
import { BeforeAfter } from "@/components/sections/BeforeAfter";
import { HeroBadge } from "@/components/sections/VideoHero";

/**
 * Paid-traffic landing page for dental implants.
 *
 * Built after reviewing the two reference pages the marketing team sent over. What is taken
 * from them: one page, one conversion point, no navigation, the qualifier form above the
 * fold, proof before price, and a noindex tag so it never competes with the real treatment
 * page in organic search.
 *
 * What is deliberately not taken from them:
 *
 *  - No free consultation, as of 2026-11-29. The page ran a free-consultation offer for a
 *    while; the practice then asked for every detail to follow the live site, and
 *    ldic.ie/prices lists implant consultations as paid (specialist consultation with OPG
 *    €200, with CT scan €300) with no free offer anywhere. OFFER below is therefore off
 *    and the page quotes the published fees. Turn it back on only if the practice
 *    confirms a free offer reception will honour.
 *  - No countdown timer. A deadline that resets every week is a misleading commercial
 *    practice under consumer protection law. If the practice runs a genuine time-limited
 *    offer, that is a different conversation and the banner can be added then.
 *  - No "30% cheaper than average" style comparison. A comparative price claim has to be
 *    substantiated, and nobody here has the dataset to substantiate it. Publishing the
 *    actual prices is a stronger move anyway: the reference pages both hide behind a
 *    monthly figure, and this page answers the question they avoid.
 *  - No "us versus a typical cheaper clinic" table. The reference page lists what a rival
 *    supposedly does badly; nobody can substantiate that, and dentists may not disparage
 *    other practices in advertising. COMPARISON below keeps the useful part - a side-by-
 *    side the visitor can scan - but the second column is the question to put to any
 *    clinic, not a claim about one.
 *
 * Everything on the page comes from the same database and content modules as the main site,
 * so prices, clinicians, case studies and testimonials stay correct when the practice edits
 * them in /admin. Nothing here is a second copy of the facts.
 *
 * PERFORMANCE: this page is bought with ad spend, so every byte is a cost. The hero has
 * no photograph at all - the background is a CSS gradient and the LCP is the headline
 * text. The reference pages weigh 3.7MB and 10MB; this one should stay well under 300KB
 * on mobile.
 */

export const metadata: Metadata = {
  title: "Dental Implant Consultation in Lucan | LDIC",
  description:
    "Dental implant consultation in Lucan Village with an implant and periodontal team. Implants from €950, published prices, a written plan before you commit. Request a call back.",
  // The layout sets noindex; the canonical points at the real page so any link equity this
  // picks up goes somewhere useful.
  alternates: { canonical: `${site.url}/treatments/dental-implants` },
};

/**
 * The offer the page is built around. One switch, because an offer is a promise reception
 * has to keep: when `free` is false every "free" disappears and the published consultation
 * fee is quoted instead, so the page can never advertise something the practice stopped.
 */
const OFFER: { free: boolean } = { free: false };

/**
 * Prices quoted on the page. The treatment's own list leads with the €300 specialist
 * consultation; with the free offer running that row would contradict the headline, so the
 * CT scan is listed on its own instead - it is what a patient may still pay for.
 */
const PRICE_SLUGS = OFFER.free
  ? ["implant", "crown-on-implant", "ct-scan", "bone-graft", "sinus-lift", "iv-sedation"]
  : [
      "specialist-consultation-opg",
      "specialist-consultation-ct",
      "implant",
      "crown-on-implant",
      "bone-graft",
      "sinus-lift",
      "iv-sedation",
    ];

/**
 * What each step costs, by position in the treatment's process list (content/treatments.ts).
 * Slugs, not figures: the amounts are read from the price list, so a step can never quote
 * a price the pricing page does not. Steps with nothing to pay are simply left out.
 */
const STEP_PRICE_SLUGS: readonly (readonly string[])[] = [
  ["specialist-consultation-opg", "specialist-consultation-ct"],
  [],
  ["implant", "bone-graft", "sinus-lift", "iv-sedation"],
  [],
  ["crown-on-implant"],
  [],
];

/** The three figures a visitor actually wants before they read anything else. */
const HEADLINE_PRICE_SLUGS = ["implant", "crown-on-implant", OFFER.free ? "ct-scan" : "specialist-consultation-ct"];

/** Why someone should pick this practice over the next ad in the results. All verifiable. */
const DIFFERENTIATORS = [
  {
    title: "CT imaging on site",
    body: "Implants are planned from a 3D scan taken here, not referred out and waited on.",
  },
  {
    title: "A periodontist and an oral surgeon",
    body: "Both work at the practice, so grafts and complex cases stay under one roof.",
  },
  {
    title: "IV sedation available",
    body: "For nervous patients, sedation is offered in-house by the same team.",
  },
  {
    title: "Written costs before you commit",
    body: "You leave the consultation with a plan and a price in writing. Nothing is booked on the day.",
  },
];

/**
 * What the free consultation covers. Each line maps to something the practice already does
 * at an implant assessment (content/treatments.ts, process steps 1-2) - nothing promised
 * here is new. Shown only while OFFER.free is on.
 */
const CONSULTATION_INCLUDES = [
  "An examination by a dentist on the implant team",
  "A straight answer on whether implants suit you - and what the alternatives are",
  "A written treatment plan with the total cost, to take away",
  "Time for your questions, with no pressure to decide on the day",
];

/**
 * "Why choose Lucan" as a side-by-side. Left: what this practice does, every line already
 * stated elsewhere on the site (content/treatments.ts, the price list). Right: the question
 * worth asking wherever else the visitor is getting a quote - never a claim about what
 * another clinic does.
 */
const COMPARISON = [
  {
    topic: "A 3D scan before surgery",
    here: "CT scanner on site. The implant position is planned from the scan before the day of surgery.",
    ask: "Is a CT scan part of the plan, and is it taken there or somewhere else?",
  },
  {
    topic: "Who places the implant",
    here: "Dentists with postgraduate training in periodontology and oral surgery, named on this page.",
    ask: "Who exactly will carry out the surgery, and what is their training?",
  },
  {
    topic: "Gum health",
    here: "A periodontist on the team, so gum problems are assessed and treated at the same practice.",
    ask: "Will my gums be checked, and treated if needed, before an implant goes in?",
  },
  {
    topic: "If bone is short",
    here: "Bone grafting and sinus lifts are carried out here, by the same team.",
    ask: "If I need a graft, will I be sent elsewhere for it?",
  },
  {
    topic: "The price",
    here: "A published price list, and a written plan with the total cost before anything begins.",
    ask: "Is the quote in writing, and does it cover the whole treatment including the crown?",
  },
  {
    topic: "Nervous patients",
    here: "IV sedation is available at the practice.",
    ask: "Is sedation offered, and what does it cost?",
  },
  {
    topic: "Afterwards",
    here: "Reviews and hygiene visits in Lucan Village, with the team who treated you.",
    ask: "Where will my follow-up appointments be, and who with?",
  },
];

/**
 * Extra questions for this page, asked ahead of the treatment's own FAQs. Paid visitors are
 * comparing quotes, so these are the comparison questions. Figures are read from the price
 * list at render time (see landingFaqs in the page), never typed here.
 */
type Price = { name: string; price: string };
function landingFaqs(find: (slug: string) => Price | undefined) {
  const opg = find("specialist-consultation-opg");
  const ct = find("specialist-consultation-ct");
  const implant = find("implant");
  const crown = find("crown-on-implant");
  const faqs: { question: string; answer: string }[] = [];

  if (opg && ct) {
    faqs.push({
      question: "What does the implant consultation cost?",
      answer: `A specialist consultation with an OPG X-ray is ${opg.price}, and with a CT scan it is ${ct.price}. Which one you need depends on your case. Either way you leave with a written plan and a total cost, and there is no obligation to go ahead.`,
    });
  }
  if (implant && crown) {
    faqs.push({
      question: "How much is a full arch, or several teeth?",
      answer: `There is no single figure, because it depends on how many implants are needed and what they support. The published prices are: implant ${implant.price.toLowerCase()}, crown on implant ${crown.price.toLowerCase()}. For several teeth or a full arch, the number of implants and the type of bridge or denture are decided from your scan, and the total is set out in your written plan before you commit to anything.`,
    });
  }
  faqs.push({
    question: "Why are some implant quotes cheaper than others?",
    answer:
      "Quotes often cover different things. Before comparing two prices, check whether each one includes the scan, the implant, the crown, any bone grafting, sedation and the follow-up visits, and whether it is in writing. Ask who will place the implant and what the implant and crown are made of. A written plan that lists every stage is the only fair basis for comparing.",
  });
  return faqs;
}

/** Short facts under the hero - the kind a visitor checks before they trust a page. */
const TRUST_FACTS = [
  { label: "Where", value: `${site.address.street}, opposite AIB Bank` },
  { label: "Hours", value: "Monday to Friday, 9am to 5:30pm" },
  { label: "Imaging", value: "Digital X-ray, OPG and CT on site" },
  { label: "PRSI", value: "Exams and scale & polish, subject to eligibility" },
];

export default async function ImplantsLandingPage() {
  const treatment = getTreatment("dental-implants");
  if (!treatment) throw new Error("dental-implants treatment content is missing");

  const [prices, team, caseStudies, testimonials] = await Promise.all([
    getPrices(PRICE_SLUGS),
    getTeamForTreatment("dental-implants"),
    getCaseStudiesForTreatment("dental-implants"),
    getTestimonialsForTreatment("dental-implants"),
  ]);

  const stepPrices = (index: number) =>
    (STEP_PRICE_SLUGS[index] ?? [])
      .map((slug) => prices.find((price) => price.slug === slug))
      .filter((price): price is NonNullable<typeof price> => Boolean(price));

  const ctScan = prices.find((price) => price.slug === "ct-scan");
  const implantPrice = prices.find((price) => price.slug === "implant");
  const consultation = prices.find((price) => price.slug === "specialist-consultation-ct");
  // The treatment's own questions, with the quote-comparison ones slotted in after the
  // first (which is the price of a single implant).
  const extraFaqs = landingFaqs((slug) => prices.find((price) => price.slug === slug));
  const faqs = [treatment.faqs[0], ...extraFaqs, ...treatment.faqs.slice(1)];
  const headlinePrices = HEADLINE_PRICE_SLUGS.map((slug) => prices.find((p) => p.slug === slug)).filter(
    (price): price is NonNullable<typeof price> => Boolean(price),
  );

  return (
    <>
      <LandingHeader />

      <main>
        {/* Hero. The form sits beside the headline rather than below it: on the reference
            pages the visitor has to scroll before anything asks them a question.

            The DOM order is headline -> quiz -> reasons, which is what a phone shows: the
            first question is on the first screen, and the supporting points come after.
            Paid traffic is overwhelmingly mobile, and a quiz the visitor has to scroll to
            find is a quiz most of them never start. On desktop the grid places the quiz in
            the right-hand column spanning both rows, so it still sits beside the copy.

            Same look as the homepage hero - serif headline on paper, the main object in a
            framed card on the right - so an ad click lands somewhere that looks like the
            brand. Here the framed object is the quiz itself, not a photograph. */}
        <section className="hero-wash relative overflow-hidden border-b border-ink-100 py-9 sm:py-14 lg:py-20">
          <Container width="wide">
            <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-x-16 lg:gap-y-9">
              <div className="lg:col-start-1 lg:row-start-1 lg:pt-4">
                <p className="hidden font-accent text-lg italic text-brand-700 sm:block">
                  {site.name} &middot; Lucan Village
                </p>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 sm:mt-5">
                  Dental implants
                </p>
                <h1 className="mt-3 text-[2.5rem] leading-[1.05] sm:text-6xl lg:text-[4rem]">
                  {OFFER.free ? (
                    <>
                      A <em className="font-accent font-normal italic text-brand-600">free</em> dental
                      implant consultation in Lucan
                    </>
                  ) : (
                    <>
                      Dental implants,{" "}
                      <em className="font-accent font-normal italic text-brand-600">planned</em> and
                      placed in Lucan
                    </>
                  )}
                </h1>
                <p className="mt-5 max-w-xl font-accent text-xl italic leading-snug text-brand-800 sm:text-2xl">
                  {OFFER.free
                    ? "Find out whether implants suit you and what they would cost, with no fee for the first visit."
                    : "Assessment, CT imaging, surgery and the final crown, all at one practice with one team."}
                </p>
                {implantPrice ? (
                  <p className="mt-5 inline-flex flex-wrap gap-x-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-semibold text-brand-800">
                    Implants {implantPrice.price.charAt(0).toLowerCase() + implantPrice.price.slice(1)}
                    <span className="font-normal text-brand-700">&middot; published prices, written plan</span>
                  </p>
                ) : null}
              </div>

              <div className="relative lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24">
                {/* The same double frame as the homepage hero card. */}
                <div className="rounded-[2.25rem] border border-white/80 bg-white/45 p-2 shadow-[var(--shadow-lift)] sm:p-3">
                  <ImplantQuiz
                    submitLabel={OFFER.free ? "Request my free consultation" : "Request a call back"}
                    footnote={
                      OFFER.free
                        ? "Six quick questions, then the practice calls you to arrange your free consultation."
                        : "Six quick questions, then the practice calls you back. No obligation."
                    }
                  />
                </div>
                <div className="absolute -top-5 right-6 hidden sm:block">
                  <HeroBadge label="On site" value="CT imaging" />
                </div>
              </div>

              <div className="lg:col-start-1 lg:row-start-2">
                <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                  {DIFFERENTIATORS.map((item, index) => (
                    <li key={item.title} className="border-t border-ink-200 pt-4">
                      <p className="text-xs font-semibold tracking-[0.16em] text-brand-600">0{index + 1}</p>
                      <p className="mt-1.5 font-display text-xl leading-snug text-ink-900">{item.title}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{item.body}</p>
                    </li>
                  ))}
                </ul>

                <p className="mt-8 text-sm text-ink-500">
                  Prefer to talk it through?{" "}
                  <a href={`tel:${site.phoneE164}`} className="font-semibold text-brand-700 underline">
                    {site.phone}
                  </a>
                  , Monday to Friday, 9am to 5:30pm.
                </p>
              </div>
            </div>
          </Container>
        </section>

        {/* Trust strip. Small, factual, scannable - answers "is this a real clinic near me"
            before the page asks for anything. */}
        <div className="border-b border-ink-100 bg-white">
          <Container width="wide">
            <dl className="grid gap-x-8 gap-y-3 py-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_FACTS.map((fact) => (
                <div key={fact.label} className="flex gap-2">
                  <dt className="shrink-0 font-semibold text-brand-700">{fact.label}</dt>
                  <dd className="text-ink-600">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </div>

        {/* Why here. A side-by-side the visitor can scan in ten seconds: what this practice
            does, against the question to ask anywhere else. See the note on COMPARISON. */}
        <Section>
          <Container width="wide">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
                Comparing clinics
              </p>
              <h2 className="mt-3 text-3xl sm:text-4xl">
                Why patients across Dublin West{" "}
                <em className="font-accent font-normal italic text-brand-600">choose Lucan</em>
              </h2>
              <p className="mt-4 text-lg text-ink-500">
                What you get here, next to the question worth asking wherever else you are
                getting a quote.
              </p>
            </div>

            <div className="mx-auto mt-10 max-w-5xl">
              <div
                aria-hidden="true"
                className="hidden grid-cols-[0.85fr_1.25fr_1.1fr] md:grid"
              >
                <span />
                <span className="rounded-t-[1.75rem] bg-brand-800 px-6 pb-3 pt-6 text-center text-sm font-semibold text-white">
                  Lucan Dental
                </span>
                <span className="px-6 pb-3 pt-6 text-sm font-semibold text-ink-500">
                  Ask any other clinic
                </span>
              </div>
              <ul className="grid gap-4 md:gap-0">
                {COMPARISON.map((row, index) => (
                  <li
                    key={row.topic}
                    className="grid overflow-hidden rounded-[var(--radius-card)] border border-ink-200 md:grid-cols-[0.85fr_1.25fr_1.1fr] md:overflow-visible md:rounded-none md:border-0"
                  >
                    <p className="bg-ink-50 px-5 py-3 font-display text-lg text-ink-900 md:flex md:items-center md:border-t md:border-ink-200 md:bg-transparent md:px-0 md:py-5 md:pr-6">
                      {row.topic}
                    </p>
                    <p
                      className={[
                        "flex gap-3 bg-brand-800 px-5 py-4 text-[0.95rem] leading-relaxed text-white md:px-6 md:py-5",
                        index === COMPARISON.length - 1 ? "md:rounded-b-[1.75rem] md:pb-7" : "",
                      ].join(" ")}
                    >
                      <CheckIcon inverted />
                      <span>
                        <span className="sr-only">At this practice: </span>
                        {row.here}
                      </span>
                    </p>
                    <p className="flex gap-3 px-5 py-4 text-[0.95rem] leading-relaxed text-ink-600 md:border-t md:border-ink-200 md:px-6 md:py-5">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-100 text-xs font-bold text-gold-700"
                      >
                        ?
                      </span>
                      <span>
                        <span className="sr-only">Ask elsewhere: </span>
                        {row.ask}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </Section>

        {/* Before and after. Renders only once the practice has published a consented case
            in /admin/case-studies - the same rule the main site follows. An empty section
            is better than a stock photo pretending to be a patient. */}
        {caseStudies.length > 0 ? (
          <Section tone="tint">
            <Container width="wide">
              <div className="mx-auto max-w-2xl text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
                  Before and after
                </p>
                <h2 className="mt-3 text-3xl sm:text-4xl">Treatment carried out at the practice</h2>
                <p className="mt-4 text-lg text-ink-500">
                  Real cases from this practice, published with the patient&apos;s written consent.
                </p>
              </div>
              <div className="mt-10">
                <BeforeAfter studies={caseStudies} />
              </div>
            </Container>
          </Section>
        ) : null}

        {/* What the offer actually covers. The single most-read section on the reference
            pages, and the one a sceptical visitor uses to decide whether "free" has a catch. */}
        {OFFER.free ? (
          <Section>
            <Container width="wide">
              <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
                <div>
                  <SectionHeading
                    eyebrow="Your free consultation"
                    title="What the first visit includes"
                    intro="No catch: the first appointment is free whether or not you go ahead. Here is what happens in it."
                  />
                  <ul className="mt-7 grid gap-3.5">
                    {CONSULTATION_INCLUDES.map((item) => (
                      <li key={item} className="flex gap-3 text-[0.95rem] leading-relaxed text-ink-700">
                        <CheckIcon />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[var(--radius-card)] border border-brand-200 bg-brand-50 p-6 sm:p-8">
                  <h3 className="text-lg">If imaging is needed</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-600">
                    Implants are planned from a 3D CT scan, taken here on the same visit when
                    it is needed.{" "}
                    {ctScan ? (
                      <>
                        That is the one thing that may carry a cost -{" "}
                        <strong className="text-ink-900">{ctScan.price}</strong>, the practice&apos;s
                        published price - and it is only taken if you want to go further.
                      </>
                    ) : null}
                  </p>
                  <a
                    href="#enquiry"
                    className="mt-6 inline-block rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-ink-900 transition-colors hover:bg-gold-600"
                  >
                    Request my free consultation
                  </a>
                </div>
              </div>
            </Container>
          </Section>
        ) : null}

        {/* Process. Answers "what actually happens to me", which is the real objection. */}
        <Section tone="tint">
          <Container width="wide">
            <SectionHeading
              eyebrow="What happens"
              title="From first appointment to final tooth"
              intro={`${treatment.timeline} Where a step has a published price, it is shown with the step.`}
            />
            <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {treatment.process.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-[var(--radius-card)] border border-ink-200 bg-white p-6 shadow-[var(--shadow-soft)]"
                >
                  <span aria-hidden="true" className="font-display text-4xl leading-none text-brand-300">
                    0{index + 1}
                  </span>
                  <h3 className="mt-3 text-xl">{step.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-600">{step.body}</p>
                  {stepPrices(index).length > 0 ? (
                    <dl className="mt-4 space-y-1.5 border-t border-ink-100 pt-4 text-sm">
                      {stepPrices(index).map((price) => (
                        <div key={price.slug} className="flex justify-between gap-4">
                          <dt className="text-ink-500">{price.name}</dt>
                          <dd className="shrink-0 font-semibold text-ink-900">{price.price}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </li>
              ))}
            </ol>
          </Container>
        </Section>

        {/* Price. The reference pages lead with a monthly figure and never show a total;
            publishing the real list is both more useful and more defensible. */}
        <Section>
          <Container width="wide">
            <SectionHeading
              eyebrow="Costs"
              title="What implant treatment costs here"
              intro="These are the practice's published prices, the same ones shown on the main website. Your own plan is confirmed in writing after the consultation."
            />

            {headlinePrices.length > 0 ? (
              <ul className="mt-8 grid gap-4 sm:grid-cols-3">
                {headlinePrices.map((price) => (
                  <li
                    key={price.slug}
                    className="rounded-[var(--radius-card)] border border-ink-200 bg-white p-6"
                  >
                    <p className="text-sm font-semibold text-ink-500">{price.name}</p>
                    <p className="mt-2 font-display text-4xl tracking-tight text-ink-900">{price.price}</p>
                    {price.note ? <p className="mt-2 text-sm text-ink-500">{price.note}</p> : null}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-start">
              <div>
                {OFFER.free ? (
                  <p className="rounded-[var(--radius-card)] border border-brand-200 bg-brand-50 p-5 text-[0.95rem] leading-relaxed text-ink-600">
                    <strong className="text-ink-900">Your first implant consultation is free.</strong>{" "}
                    If a CT scan is needed to plan treatment
                    {ctScan ? (
                      <>
                        , it is <strong className="text-ink-900">{ctScan.price}</strong>
                      </>
                    ) : null}
                    , and you leave with a written plan and a total cost, whether or not you go
                    ahead.
                  </p>
                ) : consultation ? (
                  <p className="rounded-[var(--radius-card)] border border-brand-200 bg-brand-50 p-5 text-[0.95rem] leading-relaxed text-ink-600">
                    An implant assessment with a CT scan is{" "}
                    <strong className="text-ink-900">{consultation.price}</strong>. You leave it
                    with a written plan and a total cost, whether or not you go ahead.
                  </p>
                ) : null}
              </div>

              <div>
                <PriceTable items={prices} caption="Implant treatment, in full" />
                <p className="mt-3 text-xs text-ink-400">
                  {pricingDisclaimer} Last updated {pricingLastUpdated}.
                </p>
              </div>
            </div>
          </Container>
        </Section>

        {/* Named clinicians. "Who will cut into my jaw" outranks every other trust signal. */}
        {team.length > 0 ? (
          <Section tone="tint">
            <Container width="wide">
              <SectionHeading
                eyebrow="Your team"
                title="Who will carry out your treatment"
              />
              <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {team.map((member) => (
                  <li
                    key={member.slug}
                    className="rounded-[var(--radius-card)] border border-ink-200 bg-white p-6"
                  >
                    <div className="flex items-center gap-4">
                      {member.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element -- practice-supplied, fixed size
                        <img
                          src={member.photo}
                          alt={`${member.name}, ${member.role}`}
                          loading="lazy"
                          className="h-14 w-14 rounded-full bg-ink-50 object-cover object-top"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          // Solid brand-700, not a faded tint: on brand-50 the 50% version
                          // measured 2.2:1 and failed the Lighthouse contrast audit even
                          // though it is aria-hidden. Decorative or not, it is still read.
                          className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 font-bold text-brand-700"
                        >
                          {initials(member.name)}
                        </span>
                      )}
                      <div>
                        <p className="font-display text-xl leading-snug text-ink-900">{member.name}</p>
                        <p className="text-sm text-ink-500">{member.role}</p>
                      </div>
                    </div>
                    <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-600">
                      {member.summary}
                    </p>
                  </li>
                ))}
              </ul>
            </Container>
          </Section>
        ) : null}

        {/* Renders only once the practice has added consented testimonials in /admin. */}
        {testimonials.length > 0 ? (
          <Section tone="tint">
            <Container width="wide">
              <SectionHeading eyebrow="Patients" title="What people say afterwards" />
              <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {testimonials.map((testimonial) => (
                  <li
                    key={testimonial.id}
                    className="rounded-[var(--radius-card)] border border-ink-200 bg-white p-6"
                  >
                    <p className="text-[0.95rem] leading-relaxed text-ink-700">
                      &ldquo;{testimonial.quote}&rdquo;
                    </p>
                    <p className="mt-4 text-sm font-semibold text-ink-900">
                      {testimonial.author}
                    </p>
                  </li>
                ))}
              </ul>
            </Container>
          </Section>
        ) : null}

        {/* Where it is and how long it takes to get there. For a local service the unasked
            question is "is this near me" - answered with drive times, the address, the
            hours and a map, rather than leaving the visitor to open another tab. */}
        <EasyToReach tone="tint" />

        <Section>
          <Container width="narrow">
            <h2 className="text-center text-3xl sm:text-4xl">Your questions, answered</h2>
            <div className="mt-6">
              <FaqList faqs={faqs} defaultOpenFirst />
            </div>
          </Container>
        </Section>

        <Section tone="brand">
          <Container width="narrow" className="text-center">
            <h2 className="text-3xl text-white sm:text-4xl">
              {OFFER.free
                ? "Book your free implant consultation"
                : "Find out whether implants are right for you"}
            </h2>
            <p className="mt-4 text-brand-50/90">
              Six questions, then the implant team calls you back to arrange a time.
              {OFFER.free ? " No cost and" : " There is"} no obligation to go ahead with
              anything.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a
                href="#enquiry"
                className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-ink-900 transition-colors hover:bg-gold-600"
              >
                {OFFER.free ? "Request my free consultation" : "Start the questions"}
              </a>
              <a
                href={`tel:${site.phoneE164}`}
                className="rounded-full border border-brand-50/40 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-brand-700"
              >
                {site.phone}
              </a>
            </div>
          </Container>
        </Section>
      </main>

      <LandingFooter />
      <LandingStickyBar label={OFFER.free ? "Book a free consultation" : "Request a call back"} />
    </>
  );
}

function CheckIcon({ inverted }: { inverted?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={[
        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
        inverted ? "bg-white text-brand-800" : "bg-brand-600 text-white",
      ].join(" ")}
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
        <path
          d="M4 12.5l5.2 5L20 7"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
