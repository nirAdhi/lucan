import { getPrices } from "@/content/pricing";
import { Container, Section } from "@/components/ui/Layout";
import {
  EnquiryQuiz,
  type Question,
  type QuizIcon,
  type Recommendation,
} from "@/components/lp/EnquiryQuiz";

/**
 * "Not sure what you need?" - the homepage quiz.
 *
 * Five taps, then a phone number. The first answer picks a suggested treatment, shown with
 * its price on the last step; the enquiry reaches the practice (and /admin/enquiries) with
 * every answer attached, so reception knows what the call is about before they ring.
 *
 * The same rules as every other form on the site:
 *  - Questions are about what the visitor wants and when. Nothing about pain or symptoms.
 *  - Prices are read from the price list by slug, never typed here.
 *  - The suggestion is a starting point, not a diagnosis - and the copy says so.
 */

const LOOKING_FOR = "Looking for";

/** One row per first-question option: the option's wording and what it leads to. */
const PATHS: {
  option: string;
  icon: QuizIcon;
  title: string;
  body: string;
  priceSlug: string;
  /** Printed before the price when the price list entry needs a label: "Home kit €250". */
  priceLabel?: string;
  href: string;
  /** Must be a value in content/booking.ts. */
  reason: string;
  treatment: string;
  call?: boolean;
}[] = [
  {
    option: "A check-up or clean",
    icon: "checkup",
    title: "A check-up",
    body: "An examination, with cleaning if you would like it, and a written plan for anything that needs doing.",
    priceSlug: "exam-existing",
    href: "/treatments/general-dentistry",
    reason: "General examination",
    treatment: "General Dentistry",
  },
  {
    option: "Replacing missing teeth",
    icon: "gap",
    title: "Dental implants",
    body: "A consultation with the implant team to look at your options. Implants are one of them; a bridge or denture may be another.",
    priceSlug: "implant",
    href: "/treatments/dental-implants",
    reason: "Implant consultation",
    treatment: "Dental Implants",
  },
  {
    option: "Straighter teeth",
    icon: "straight",
    title: "Clear aligners or braces",
    body: "An orthodontic consultation to see whether aligners or fixed braces would suit your teeth.",
    priceSlug: "clear-aligners",
    href: "/treatments/invisalign",
    reason: "Orthodontic consultation",
    treatment: "Invisalign & Clear Aligners",
  },
  {
    option: "Whiter teeth",
    icon: "sparkle",
    title: "Teeth whitening",
    body: "A home kit with a tray made for your teeth, or whitening carried out at the practice. A dentist checks your teeth are suitable first.",
    priceSlug: "whitening-home",
    priceLabel: "Home kit",
    href: "/treatments/teeth-whitening",
    reason: "Cosmetic consultation",
    treatment: "Teeth Whitening",
  },
  {
    option: "Chipped or uneven teeth",
    icon: "chip",
    title: "Composite bonding",
    body: "A cosmetic consultation to talk through bonding, veneers or a crown, and which would suit the tooth.",
    priceSlug: "composite-bonding",
    href: "/treatments/composite-bonding",
    reason: "Cosmetic consultation",
    treatment: "Composite Bonding",
  },
  {
    option: "Something urgent",
    icon: "urgent",
    title: "An emergency appointment",
    body: "Phone the practice during opening hours so the problem can be triaged and you can be given the soonest suitable appointment.",
    priceSlug: "emergency-appointment",
    href: "/treatments/emergency-dentistry",
    reason: "Emergency appointment",
    treatment: "Emergency Dentistry",
    call: true,
  },
];

const QUESTIONS: Question[] = [
  {
    key: LOOKING_FOR,
    prompt: "What can we help you with?",
    options: PATHS.map((path) => path.option),
    icons: PATHS.map((path) => path.icon),
  },
  {
    key: "Who for",
    prompt: "Who is it for?",
    options: ["Me", "My child", "Someone else in the family"],
  },
  {
    key: "Existing patient",
    prompt: "Are you already a patient of the practice?",
    options: ["Yes", "No"],
  },
  {
    key: "Timing",
    prompt: "When would you like to be seen?",
    options: ["As soon as possible", "In the next few weeks", "In the next few months", "Just looking into it"],
  },
  {
    key: "Best time to call",
    prompt: "When is the best time to call you?",
    options: ["Morning", "Afternoon", "Any time"],
  },
];

export async function TreatmentFinder() {
  const prices = await getPrices(PATHS.map((path) => path.priceSlug));

  const byAnswer: Record<string, Recommendation> = {};
  for (const path of PATHS) {
    const price = prices.find((item) => item.slug === path.priceSlug)?.price;
    byAnswer[path.option] = {
      title: path.title,
      body: path.body,
      price: price ? (path.priceLabel ? `${path.priceLabel} ${price}` : price) : undefined,
      href: path.href,
      reason: path.reason,
      treatment: path.treatment,
      call: path.call,
    };
  }

  return (
    <Section id="find-your-treatment" className="hero-wash scroll-mt-24 !py-10 sm:!py-16">
      <Container width="wide">
        <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
              Not sure where to start?
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl">
              Five quick questions, and we&apos;ll point you the right way
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-600 sm:mt-4 sm:text-lg">
              Tell us what you are after and when suits. You&apos;ll see where to start and what it
              costs, and the practice will call you back to arrange it.
            </p>
            {/* Desktop only: on a phone these would push the first question off the screen. */}
            <ul className="mt-6 hidden gap-2.5 text-[0.95rem] text-ink-600 lg:grid">
              {[
                "Takes about a minute, on a phone or a computer",
                "Prices shown are the practice's published prices",
                "No obligation - a dentist confirms what suits you at your visit",
              ].map((line) => (
                <li key={line} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white"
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
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <EnquiryQuiz
              id="finder"
              questions={QUESTIONS}
              slug="finder"
              source="quiz:finder"
              reason="Consultation"
              treatment=""
              recommend={{ questionKey: LOOKING_FOR, byAnswer }}
              footnote="Five quick questions, then the practice calls you back. No obligation."
            />
          </div>
        </div>
      </Container>
    </Section>
  );
}
