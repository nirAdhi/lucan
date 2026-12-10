import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/content/site";
import { getTreatment } from "@/content/treatments";
import { getLandingPage } from "@/content/landingPages";
import { getPrices, pricingDisclaimer, pricingLastUpdated } from "@/content/pricing";
import { getTeamForTreatment } from "@/content/team";
import { getCaseStudiesForTreatment } from "@/content/caseStudies";
import { getTestimonialsForTreatment } from "@/content/testimonials";
import { Container, Section, SectionHeading } from "@/components/ui/Layout";
import { FaqList } from "@/components/ui/Faq";
import { PriceTable } from "@/components/ui/PriceTable";
import { initials } from "@/lib/initials";
import {
  LandingCallButton,
  LandingFooter,
  LandingHeader,
  LandingStickyBar,
} from "@/components/lp/LandingChrome";
import { EnquiryQuiz } from "@/components/lp/EnquiryQuiz";
import { HeroTicks, LandingRating, PriceCards, ProcessSteps } from "@/components/lp/LandingSections";
import { EasyToReach } from "@/components/sections/EasyToReach";
import { BeforeAfter } from "@/components/sections/BeforeAfter";
import { HeroBadge } from "@/components/sections/VideoHero";
import { EverydayCare } from "@/components/sections/TreatmentExtras";

/**
 * Paid-traffic landing page for one treatment: /lp/invisalign, /lp/teeth-whitening and so
 * on. One template; the pages are listed in content/landingPages.ts.
 *
 * The job of the page is the one the marketing brief describes: an ad click lands on a
 * single page with no menu, the page answers the questions in the order a patient asks
 * them (what is it, is it for me, what happens, what does it cost, who does it, where are
 * you), and every section leads to the same two actions - the enquiry form or the phone.
 *
 * What makes it safe to advertise:
 *  - Everything factual is read from the main site's content and the price list, so the ad
 *    page and the website cannot disagree. Only the headline and the form questions are
 *    written for this page (content/landingPages.ts - read the rules at the top of it).
 *  - noindex (set in the layout) with a canonical to the real treatment page, so ad pages
 *    never compete with the treatment pages in Google's organic results.
 *  - Before/after photos, clinicians and testimonials appear only when the practice has
 *    published them in /admin. Nothing is stock, nothing is invented.
 *
 * The hand-built implant page (app/lp/dental-implants) takes priority over this route for
 * its own address.
 */

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const page = getLandingPage(slug);
  const treatment = getTreatment(slug);
  if (!page || !treatment) return {};
  return {
    title: treatment.seo.title,
    description: treatment.seo.description,
    alternates: { canonical: `${site.url}/treatments/${treatment.slug}` },
  };
}

/** "From €750" -> "from €750", so a price can follow a label mid-line. */
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export default async function TreatmentLandingPage({ params }: Params) {
  const { slug } = await params;
  const page = getLandingPage(slug);
  const treatment = getTreatment(slug);
  if (!page || !treatment) notFound();

  const wanted = [
    ...new Set([
      ...treatment.priceSlugs,
      ...page.headlinePriceSlugs,
      page.pill.priceSlug,
      ...(page.badge?.priceSlug ? [page.badge.priceSlug] : []),
    ]),
  ];
  const [allPrices, team, caseStudies, testimonials] = await Promise.all([
    getPrices(wanted),
    getTeamForTreatment(treatment.slug),
    getCaseStudiesForTreatment(treatment.slug),
    getTestimonialsForTreatment(treatment.slug),
  ]);

  const find = (priceSlug: string) => allPrices.find((price) => price.slug === priceSlug);
  const present = <T,>(value: T | undefined): value is T => Boolean(value);
  const tablePrices = treatment.priceSlugs.map(find).filter(present);
  const headlinePrices = page.headlinePriceSlugs.map(find).filter(present);
  const pillPrice = find(page.pill.priceSlug);
  const badgeValue = page.badge?.value ?? (page.badge?.priceSlug ? find(page.badge.priceSlug)?.price : undefined);

  const quiz = (
    <EnquiryQuiz
      questions={page.questions}
      slug={treatment.slug}
      reason={treatment.bookingReason}
      treatment={treatment.name}
      team={page.team}
    />
  );

  return (
    <>
      <LandingHeader />

      <main>
        {/* Hero. DOM order is headline -> form -> reasons, which is what a phone shows: the
            first question is on the first screen. On desktop the form sits in the right
            column beside the copy. There is no photograph - the largest thing to paint is
            the headline text, which keeps the page fast on a mobile connection. */}
        <section className="hero-wash relative overflow-hidden border-b border-ink-100 py-9 sm:py-14 lg:py-20">
          <Container width="wide">
            <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-x-16 lg:gap-y-9">
              <div className="lg:col-start-1 lg:row-start-1 lg:pt-4">
                <LandingRating />
                <p className="hidden font-accent text-lg italic text-brand-700 sm:block">
                  {site.name} &middot; Lucan Village
                </p>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 sm:mt-5">
                  {page.eyebrow}
                </p>
                <h1 className="mt-3 text-[2.5rem] leading-[1.05] sm:text-6xl lg:text-[4rem]">
                  {page.headline.before}{" "}
                  <em className="font-accent font-normal italic text-brand-600">{page.headline.accent}</em>{" "}
                  {page.headline.after}
                </h1>
                <p className="mt-5 max-w-xl font-accent text-xl italic leading-snug text-brand-800 sm:text-2xl">
                  {page.sub}
                </p>
                {pillPrice ? (
                  <p className="mt-5 inline-flex flex-wrap gap-x-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-semibold text-brand-800">
                    {page.pill.label} {lowerFirst(pillPrice.price)}
                    <span className="font-normal text-brand-700">&middot; published prices, written plan</span>
                  </p>
                ) : null}

                <HeroTicks items={treatment.benefits.map((item) => item.title)} />

                {page.callFirst ? (
                  <div className="mt-7">
                    <LandingCallButton location={`lp-${treatment.slug}-hero`} />
                    <p className="mt-3 text-sm text-ink-600">Monday to Friday, 9am to 5:30pm.</p>
                  </div>
                ) : null}
              </div>

              <div className="relative lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24">
                <div className="rounded-[2.25rem] border border-white/80 bg-white/45 p-2 shadow-[var(--shadow-lift)] sm:p-3">
                  {quiz}
                </div>
                {page.badge && badgeValue ? (
                  <div className="absolute -top-5 right-6 hidden sm:block">
                    <HeroBadge label={page.badge.label} value={badgeValue} />
                  </div>
                ) : null}
              </div>

              <div className="lg:col-start-1 lg:row-start-2">
                {/* On a phone these are the one-line ticks above the form instead. */}
                <ul className="hidden gap-x-6 gap-y-5 sm:grid sm:grid-cols-2">
                  {treatment.benefits.map((item, index) => (
                    <li key={item.title} className="border-t border-ink-200 pt-4">
                      <p className="text-xs font-semibold tracking-[0.16em] text-brand-600">0{index + 1}</p>
                      <p className="mt-1.5 font-display text-xl leading-snug text-ink-900">{item.title}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{item.body}</p>
                    </li>
                  ))}
                </ul>

                {page.callFirst ? null : (
                  <p className="text-sm text-ink-500 sm:mt-8">
                    Prefer to talk it through?{" "}
                    <a href={`tel:${site.phoneE164}`} className="font-semibold text-brand-700 underline">
                      {site.phone}
                    </a>
                    , Monday to Friday, 9am to 5:30pm.
                  </p>
                )}
              </div>
            </div>
          </Container>
        </section>

        {/* Trust strip: "is this a real clinic near me", answered before anything is asked. */}
        <div className="border-b border-ink-100 bg-white">
          <Container width="wide">
            <dl className="grid gap-x-8 gap-y-3 py-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Where", value: `${site.address.street}, opposite AIB Bank` },
                { label: "Hours", value: "Monday to Friday, 9am to 5:30pm" },
                { label: "Imaging", value: "Digital X-ray, OPG and CT on site" },
                { label: "PRSI", value: "Exams and scale & polish, subject to eligibility" },
              ].map((fact) => (
                <div key={fact.label} className="flex gap-2">
                  <dt className="shrink-0 font-semibold text-brand-700">{fact.label}</dt>
                  <dd className="text-ink-600">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </div>

        {/* What it is, and who it is for - so the visitor can tell in a few seconds whether
            they are on the right page. */}
        <Section>
          <Container width="wide">
            <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
                  {page.callFirst ? "What an emergency visit is" : "What it is"}
                </p>
                <h2 className="mt-3 text-3xl sm:text-4xl">{treatment.h1}</h2>
                {treatment.whatIsIt.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-[1.02rem] leading-relaxed text-ink-600">
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className="rounded-[var(--radius-card)] border border-brand-200 bg-brand-50 p-6 sm:p-8">
                <h3 className="text-xl">{page.callFirst ? "Phone if" : "This may suit you if"}</h3>
                <ul className="mt-4 grid gap-3">
                  {treatment.whoIsItFor.map((item) => (
                    <li key={item} className="flex gap-3 text-[0.95rem] leading-relaxed text-ink-700">
                      <CheckIcon />
                      {item}
                    </li>
                  ))}
                </ul>
                <a
                  href="#enquiry"
                  className="mt-6 inline-block rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-ink-900 transition-colors hover:bg-gold-600"
                >
                  Request a call back
                </a>
              </div>
            </div>
          </Container>
        </Section>

        {/* General dentistry only: the grouped list of everyday care, with prices. No links
            out - an ad page has one way forward, the form. */}
        {treatment.slug === "general-dentistry" ? (
          <EverydayCare ctaHref="#enquiry" links={false} tone="tint" />
        ) : null}

        {/* Before and after: only once a consented case is published in /admin/case-studies. */}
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

        {/* Process: "what actually happens to me" is the real objection. */}
        <Section tone="tint">
          <Container width="wide">
            <SectionHeading eyebrow="What happens" title="Step by step" intro={treatment.timeline} />
            <ProcessSteps steps={treatment.process} />
          </Container>
        </Section>

        {/* Price: the published list, not a monthly figure with the total left out. */}
        <Section>
          <Container width="wide">
            <SectionHeading
              eyebrow="Costs"
              title="What it costs here"
              intro="These are the practice's published prices, the same ones shown on the main website. Your own plan is confirmed in writing before any treatment starts."
            />

            <PriceCards prices={headlinePrices} />

            <div className="mx-auto mt-8 max-w-3xl">
              <PriceTable items={tablePrices} caption={`${treatment.name} prices`} />
              <p className="mt-3 text-xs text-ink-500">
                {pricingDisclaimer} Last updated{" "}
                {new Date(`${pricingLastUpdated}T00:00:00Z`).toLocaleDateString("en-IE", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                })}
                .
              </p>
            </div>
          </Container>
        </Section>

        {/* Named clinicians, when the practice has linked any to this treatment in /admin. */}
        {team.length > 0 ? (
          <Section tone="tint">
            <Container width="wide">
              <SectionHeading eyebrow="Your team" title="Who will carry out your treatment" />
              <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {team.map((member) => (
                  <li key={member.slug} className="rounded-[var(--radius-card)] border border-ink-200 bg-white p-6">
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
                    <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-600">{member.summary}</p>
                  </li>
                ))}
              </ul>
            </Container>
          </Section>
        ) : null}

        {/* Only once the practice has added consented testimonials in /admin. */}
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
                    <p className="mt-4 text-sm font-semibold text-ink-900">{testimonial.author}</p>
                  </li>
                ))}
              </ul>
            </Container>
          </Section>
        ) : null}

        {/* "Is this near me": drive times, address, hours and a map. */}
        <EasyToReach tone="tint" />

        <Section>
          <Container width="narrow">
            <h2 className="text-center text-3xl sm:text-4xl">Your questions, answered</h2>
            <div className="mt-6">
              <FaqList faqs={treatment.faqs} defaultOpenFirst />
            </div>
          </Container>
        </Section>

        <Section tone="brand">
          <Container width="narrow" className="text-center">
            <h2 className="text-3xl text-white sm:text-4xl">{page.closing.title}</h2>
            <p className="mt-4 text-brand-50/90">
              {page.closing.body} There is no obligation to go ahead with anything.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a
                href="#enquiry"
                className="rounded-full bg-gold-500 px-7 py-3.5 font-semibold text-ink-900 transition-colors hover:bg-gold-600"
              >
                {page.callFirst ? "Request a call back" : "Start the questions"}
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
      <LandingStickyBar />
    </>
  );
}

function CheckIcon() {
  return (
    <span
      aria-hidden="true"
      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white"
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
        <path d="M4 12.5l5.2 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
