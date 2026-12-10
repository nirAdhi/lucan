import type { Metadata } from "next";
import Link from "next/link";
import { cta, site, whyChoose } from "@/content/site";
import { featuredTreatments, treatments } from "@/content/treatments";
import { getTeam } from "@/content/team";
import { getPrices } from "@/content/pricing";
import { homepageFaqs } from "@/content/faqs";
import { patientStories } from "@/content/stories";
import { publishedPosts } from "@/content/posts";
import { buildMetadata } from "@/lib/seo";
import { faqSchema } from "@/lib/schema";
import { Card, Container, JsonLd, Section, SectionHeading } from "@/components/ui/Layout";
import { LinkButton } from "@/components/ui/Button";
import { TreatmentCard } from "@/components/ui/Cards";
import { TeamCard } from "@/components/team/TeamCard";
import { FaqList } from "@/components/ui/Faq";
import { PriceTable } from "@/components/ui/PriceTable";
import { GoogleRatingCard } from "@/components/sections/GoogleRatingCard";
import { GoogleReviews } from "@/components/sections/GoogleReviews";
import { VideoHero } from "@/components/sections/VideoHero";
import { InsideThePractice } from "@/components/sections/InsideThePractice";
import { TreatmentFinder } from "@/components/sections/TreatmentFinder";
import {
  HeroSlideBadge,
  HeroSlideCopy,
  HeroSlidesProvider,
  type HeroSlide,
} from "@/components/sections/HeroSlides";
import { CaseStudiesGallery } from "@/components/sections/CaseStudiesGallery";
import { Testimonials } from "@/components/sections/Testimonials";
import { BookingCta } from "@/components/sections/BookingCta";
import { PracticeDetailsCard, PracticeMap } from "@/components/sections/LocationBlock";

export const metadata: Metadata = buildMetadata({
  title: "Dentist in Lucan, Co. Dublin | Lucan Dental & Implantology Centre",
  description:
    "Dental care and implantology in Lucan Village, Co. Dublin. General, cosmetic and implant dentistry, emergency appointments and published prices. Book online or call (01) 628 1500.",
  path: "/",
});

const trustPoints = [
  { label: "Implantology", detail: "A practice built around implant and periodontal care" },
  { label: "On site", detail: "Digital X-rays, OPG and CT imaging" },
  { label: "Mon–Fri", detail: "9am to 5:30pm, some Saturdays by appointment" },
  { label: "PRSI", detail: "Exams and scale & polish, subject to eligibility" },
];

/** "From \u20ac950" -> "from \u20ac950", for use mid-sentence. */
function lower(price: string): string {
  return price.charAt(0).toLowerCase() + price.slice(1);
}

export default async function HomePage() {
  const team = await getTeam();
  const headlinePrices = await getPrices([
    "exam-existing",
    "exam-and-clean",
    "implant",
    "clear-aligners",
    "whitening-surgery",
    "emergency-appointment",
  ]);

  // Prices in the hero are read from the price list, never typed here, so the hero can
  // not quote a figure the pricing page does not. A slide whose price is missing still
  // shows, with a plain line in place of the figure.
  const [implant, aligners, firstOrtho, whiteningHome, whiteningSurgery] = await getPrices([
    "implant",
    "clear-aligners",
    "ortho-first-consultation",
    "whitening-home",
    "whitening-surgery",
  ]).then((found) =>
    ["implant", "clear-aligners", "ortho-first-consultation", "whitening-home", "whitening-surgery"].map(
      (slug) => found.find((price) => price.slug === slug),
    ),
  );

  const heroSlides: HeroSlide[] = [
    {
      key: "practice",
      tab: "The practice",
      eyebrow: "General, cosmetic & implant dentistry",
      before: "Dentistry and implantology in the",
      accent: "heart",
      after: "of Lucan",
      sub: "For adults and children, from a team that includes a periodontist and an oral surgeon.",
      pill: "Open Monday to Friday, 9am to 5:30pm",
      // The phone number is already in the header and the bar at the foot of a phone screen.
      secondary: { href: "#finder", label: "Take the 1-minute quiz" },
      badge: { label: "On site", value: "CT imaging" },
    },
    {
      key: "dental-implants",
      tab: "Implants",
      eyebrow: "Dental implants",
      before: "Missing teeth, replaced with",
      accent: "implants",
      after: "",
      sub: "Planned from a CT scan taken here, and placed by a team with postgraduate training in periodontology and oral surgery.",
      pill: implant ? `Implants ${lower(implant.price)}` : "Planned with on-site CT imaging",
      secondary: { href: "/treatments/dental-implants", label: "About implants" },
      badge: { label: "On site", value: "CT imaging" },
      treatment: "dental-implants",
    },
    {
      key: "invisalign",
      tab: "Clear aligners",
      eyebrow: "Invisalign & clear aligners",
      before: "Straighter teeth with",
      accent: "clear",
      after: "aligners",
      sub: "Removable, near-invisible aligners, assessed and reviewed in Lucan Village throughout treatment.",
      pill: aligners ? `Clear aligners ${lower(aligners.price)}` : "Assessed and reviewed in Lucan",
      secondary: { href: "/treatments/invisalign", label: "About aligners" },
      badge: firstOrtho
        ? { label: "First consultation", value: firstOrtho.price }
        : { label: "Fixed braces", value: "Also offered" },
      treatment: "invisalign",
    },
    {
      key: "teeth-whitening",
      tab: "Whitening",
      eyebrow: "Teeth whitening",
      before: "Whiter teeth, at home or",
      accent: "in the chair",
      after: "",
      sub: "A home kit with a tray made for your own teeth, or whitening carried out at the practice.",
      pill:
        whiteningHome && whiteningSurgery
          ? `Home kit ${whiteningHome.price} \u00b7 in surgery ${whiteningSurgery.price}`
          : "Home kits and in-surgery whitening",
      secondary: { href: "/treatments/teeth-whitening", label: "About whitening" },
      badge: whiteningHome
        ? { label: "Home kit", value: whiteningHome.price }
        : { label: "Whitening", value: "Two options" },
      treatment: "teeth-whitening",
    },
  ];

  return (
    <>
      {/* Hero (PRD s6, s7): who, where, what, and the primary action, above the fold.
          Copy on paper to the left, the practice footage in an arched window on the right. The copy
          rotates: the practice first (that slide is the <h1>), then the three treatments
          most people arrive looking for, each with its price. See HeroSlides.tsx. */}
      <HeroSlidesProvider count={heroSlides.length}>
        <VideoHero
          badge={<HeroSlideBadge badges={heroSlides.map((slide) => slide.badge)} />}
          floating={<GoogleRatingCard />}
        >
          <HeroSlideCopy
            slides={heroSlides}
            book={cta.book}
          />
        </VideoHero>
      </HeroSlidesProvider>

      {/* Trust strip - factual practice attributes only, as one quiet line rather than four
          cards. The same facts are expanded in "Why patients choose the practice" below;
          three separate card grids saying the same thing is what made this page feel busy. */}
      <div className="border-y border-ink-100 bg-white">
        <Container width="wide">
          <ul className="flex flex-wrap justify-center gap-x-10 gap-y-3 py-6 text-sm text-ink-500">
            {trustPoints.map((point) => (
              <li key={point.label}>
                <span className="font-semibold text-brand-700">{point.label}</span>
                <span className="mx-2 text-ink-300">&middot;</span>
                {point.detail}
              </li>
            ))}
          </ul>
        </Container>
      </div>

      {/* The quiz, straight under the hero: the first thing a visitor can DO on the page. */}
      <TreatmentFinder />

      {/* What the place is like, before what it treats. */}
      <InsideThePractice />

      {/* Key treatments (PRD s7) - each links to its own landing page (PRD s8). */}
      <Section tone="tint">
        <Container width="wide">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Treatments"
              title="What we treat"
              intro="Each treatment has its own page with the process, the timescale and the price."
            />
            <Link
              href="/treatments"
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              All {treatments.length} treatments &rarr;
            </Link>
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTreatments.map((treatment) => (
              <TreatmentCard key={treatment.slug} treatment={treatment} />
            ))}
          </ul>
        </Container>
      </Section>

      {/* Why choose LDIC (PRD s6). */}
      <Section>
        <Container width="wide">
          <SectionHeading
            eyebrow="Why LDIC"
            title="Why patients choose the practice"
            intro="Implantology is the practice's focus, alongside everyday general and cosmetic dentistry."
          />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {whyChoose.map((reason) => (
              <li
                key={reason.title}
                className="rounded-[var(--radius-card)] border border-ink-200 bg-white p-5 shadow-[var(--shadow-soft)]"
              >
                <h3 className="font-semibold text-ink-900">{reason.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-500">{reason.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* About teaser - short intro + link through, same line PageHero uses on /about. */}
      <Section tone="tint">
        <Container width="narrow" className="text-center">
          <SectionHeading
            eyebrow="About the practice"
            title="An implantology practice in Lucan Village"
            intro="Lucan Dental & Implantology Centre provides everyday dental care for adults and children, alongside the implant, periodontal and surgical treatment the practice is named for."
            align="center"
          />
          <Link
            href="/about"
            className="mt-6 inline-block text-sm font-semibold text-brand-700 hover:underline"
          >
            More about the practice &rarr;
          </Link>
        </Container>
      </Section>

      {/* Team (PRD s7, s46). */}
      <Section>
        <Container width="wide">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Our team"
              title="The dentists who will treat you"
              intro="A periodontist, an oral surgeon, and general and cosmetic dentists for everyday care."
            />
            <Link href="/our-team" className="text-sm font-semibold text-brand-700 hover:underline">
              Meet the team &rarr;
            </Link>
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member) => (
              <TeamCard key={member.slug} member={member} />
            ))}
          </ul>
        </Container>
      </Section>

      {/* Real Google review quotes - renders nothing until content/site.ts's
          googlePlaceId + GOOGLE_PLACES_API_KEY are set (see lib/googleRating.ts). */}
      <GoogleReviews />

      {/* Patient testimonials - admin-managed at /admin/testimonials, renders nothing
          until at least one consented testimonial exists. */}
      <Testimonials limit={3} />

      {/* Before/after gallery - admin-managed at /admin/case-studies, renders nothing
          until at least one consented case study exists. */}
      <CaseStudiesGallery />

      {/* Patient stories (PRD s43) - rendered only when consented stories exist. */}
      {patientStories.length > 0 ? (
        <Section>
          <Container width="wide">
            <SectionHeading eyebrow="Patient stories" title="Treatment at the practice" />
            <ul className="mt-10 grid gap-5 lg:grid-cols-3">
              {patientStories.slice(0, 3).map((story) => (
                <Card as="li" key={story.slug}>
                  <h3 className="font-semibold">{story.headline}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-500">{story.result}</p>
                  <Link
                    href={`/patient-stories#${story.slug}`}
                    className="mt-4 inline-block text-sm font-semibold text-brand-700 hover:underline"
                  >
                    Read the story &rarr;
                  </Link>
                </Card>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {/* Pricing (PRD s7, s44). */}
      <Section>
        <Container width="wide">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center">
            <div>
              <SectionHeading
                eyebrow="Pricing"
                title="Prices published, plans in writing"
                intro="The full price list is on the site, so you can see what treatment costs before you come in. A written plan with the final cost follows your examination."
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton href="/pricing" variant="outline">
                  See the full price list
                </LinkButton>
                <LinkButton href="/faqs#costs-and-prsi" variant="ghost">
                  PRSI and payment
                </LinkButton>
              </div>
            </div>
            <PriceTable items={headlinePrices} caption="A few common treatments" />
          </div>
        </Container>
      </Section>

      {/* Location (PRD s11). */}
      <Section tone="tint" id="location">
        <Container width="wide">
          <SectionHeading
            eyebrow="Find us"
            title="In Lucan Village, opposite AIB Bank"
            intro="Convenient for Lucan, Adamstown, Palmerstown, Clondalkin and Dublin West."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
            <PracticeDetailsCard />
            <PracticeMap />
          </div>
        </Container>
      </Section>

      {/* FAQs (PRD s7) with matching FAQPage markup. */}
      <Section>
        <Container width="narrow">
          <SectionHeading eyebrow="FAQs" title="Common questions" align="center" />
          <div className="mt-10">
            <FaqList faqs={homepageFaqs} defaultOpenFirst />
          </div>
          <p className="mt-6 text-center text-sm text-ink-500">
            More questions?{" "}
            <Link href="/faqs" className="font-semibold text-brand-700 hover:underline">
              Read the full FAQs
            </Link>
          </p>
        </Container>
      </Section>

      {publishedPosts.length > 0 ? (
        <Section tone="tint">
          <Container width="wide">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading eyebrow="Blog" title="From the practice" />
              <Link href="/blog" className="text-sm font-semibold text-brand-700 hover:underline">
                All articles &rarr;
              </Link>
            </div>
            <ul className="mt-10 grid gap-5 lg:grid-cols-3">
              {publishedPosts.slice(0, 3).map((post) => (
                <Card as="li" key={post.slug}>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-600">
                    {post.category}
                  </p>
                  <h3 className="mt-2 font-semibold">
                    <Link href={`/blog/${post.slug}`} className="hover:text-brand-700">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-500">{post.excerpt}</p>
                </Card>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      <BookingCta location="home-footer" />

      <JsonLd data={faqSchema(homepageFaqs)} />
    </>
  );
}
