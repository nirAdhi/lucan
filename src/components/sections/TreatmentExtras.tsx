import Link from "next/link";
import { site } from "@/content/site";
import { getPrices, type PriceItem } from "@/content/pricing";
import { Container, Section, SectionHeading } from "@/components/ui/Layout";

/**
 * Extra sections for the implant and general dentistry pages, used by both the treatment
 * page and the ad page for each.
 *
 * The same rules as the rest of the site: every price is read from the price list by slug,
 * nothing is compared with another clinic, and nothing promises a result. Where the
 * practice publishes no price (several implants, implant-held dentures) the card says the
 * cost is set out in the written plan - it does not invent one.
 *
 * `ctaHref` is where the buttons go: the quiz on the page that renders the section.
 * `links` is false on ad pages, which deliberately have no way out except the form.
 */

function Check() {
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

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

function pick(prices: PriceItem[], slug: string): string | undefined {
  return prices.find((price) => price.slug === slug)?.price;
}

/* ------------------------------------------------------------------ implants */

/**
 * "Which of these is you?" - three cards, so a visitor finds their own situation before
 * reading about implants in general. On a phone the cards swipe sideways.
 */
export async function ImplantOptions({ ctaHref, tone = "white" }: { ctaHref: string; tone?: "white" | "tint" }) {
  const prices = await getPrices(["implant", "crown-on-implant"]);
  const implant = pick(prices, "implant");
  const crown = pick(prices, "crown-on-implant");

  const cards = [
    {
      title: "One missing tooth",
      lead: "A single implant with a crown on top, made to match the teeth beside it.",
      price: implant ? `Implant ${lowerFirst(implant)}` : "Priced in your written plan",
      priceNote: crown ? `Crown on the implant ${lowerFirst(crown)}` : undefined,
      points: [
        "The teeth either side are left alone",
        "Fixed in place and cleaned like your own tooth",
        "Planned from a CT scan taken at the practice",
      ],
    },
    {
      title: "Several missing teeth",
      lead: "Implants can carry a bridge, so a row of missing teeth does not always need an implant for each one.",
      price: "Priced in your written plan",
      priceNote: "It depends on how many implants your scan shows are needed",
      points: [
        "A fixed alternative to a partial denture",
        "The number of implants is planned from your scan",
        "Stages, timescale and total cost in writing first",
      ],
    },
    {
      title: "A denture that moves",
      lead: "Implants can also support a denture, to help hold it in place.",
      price: "Priced in your written plan",
      priceNote: "What is possible is decided from your CT scan",
      points: [
        "Assessed with OPG and CT imaging on site",
        "Bone grafting and sinus lifts carried out here if needed",
        "Stages, timescale and total cost in writing first",
      ],
    },
  ];

  return (
    <Section tone={tone}>
      <Container width="wide">
        <SectionHeading
          eyebrow="Your options"
          title="Which of these sounds like you?"
          intro="Implant treatment is planned for the person, not picked from a menu. These are the three situations most people arrive with."
        />
        <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0">
          {cards.map((card) => (
            <li
              key={card.title}
              className="flex w-[84%] shrink-0 snap-center flex-col rounded-[var(--radius-card)] border border-ink-200 bg-white p-6 shadow-[var(--shadow-soft)] sm:w-auto"
            >
              <h3 className="font-display text-2xl leading-snug text-ink-900">{card.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-600">{card.lead}</p>
              <p className="mt-4 text-lg font-semibold text-brand-700">{card.price}</p>
              {card.priceNote ? <p className="text-sm text-ink-500">{card.priceNote}</p> : null}
              <ul className="mb-6 mt-4 grid gap-2.5 border-t border-ink-100 pt-4">
                {card.points.map((point) => (
                  <li key={point} className="flex gap-2.5 text-sm leading-relaxed text-ink-700">
                    <Check />
                    {point}
                  </li>
                ))}
              </ul>
              <a
                href={ctaHref}
                className="mt-auto inline-flex min-h-12 items-center justify-center rounded-full bg-gold-500 px-6 text-sm font-semibold text-ink-900 transition-colors hover:bg-gold-600"
              >
                Ask about this
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-ink-500">
          Whether implants are suitable is confirmed at a consultation, after an examination and
          imaging. Prices are the practice&apos;s published prices.
        </p>
      </Container>
    </Section>
  );
}

/**
 * The two things that stop people enquiring about implants: "I was told I don't have
 * enough bone" and "I'm nervous about the surgery". Answered plainly, with the price.
 */
export async function ImplantWorries({ ctaHref, tone = "tint" }: { ctaHref: string; tone?: "white" | "tint" }) {
  const prices = await getPrices(["bone-graft", "sinus-lift", "iv-sedation", "ct-scan"]);
  const graft = pick(prices, "bone-graft");
  const sinus = pick(prices, "sinus-lift");
  const sedation = pick(prices, "iv-sedation");
  const ct = pick(prices, "ct-scan");

  const rows = [
    { name: "Bone graft", when: "Where the bone is too thin for an implant", price: graft },
    { name: "Sinus lift", when: "For upper back teeth, where bone under the sinus is short", price: sinus },
  ].filter((row) => row.price);

  return (
    <Section tone={tone}>
      <Container width="wide">
        <SectionHeading
          eyebrow="Two common worries"
          title="Not enough bone? Nervous about surgery?"
          intro="Neither has to rule implants out. Both are dealt with at the practice."
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-ink-200 bg-white p-6 sm:p-8">
            <h3 className="text-xl">If you have been told there is not enough bone</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-600">
              When a tooth has been missing for a while, the bone that held it can shrink. A CT
              scan{ct ? ` (${ct})` : ""}, taken at the practice, shows how much there is. If it
              needs building up, that is done here, and it is in your written plan with its
              price before anything starts.
            </p>
            {rows.length > 0 ? (
              <dl className="mt-5 divide-y divide-ink-100 border-y border-ink-100">
                {rows.map((row) => (
                  <div key={row.name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-3">
                    <dt className="font-semibold text-ink-900">
                      {row.name}
                      <span className="block text-sm font-normal text-ink-500">{row.when}</span>
                    </dt>
                    <dd className="whitespace-nowrap font-semibold text-brand-700">{row.price}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <p className="mt-4 text-sm text-ink-500">
              Whether grafting is suitable for you is a clinical decision made at consultation.
            </p>
          </div>

          <div className="rounded-[var(--radius-card)] border border-brand-200 bg-brand-50 p-6 sm:p-8">
            <h3 className="text-xl">If you are nervous</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-700">
              Implants are placed under local anaesthetic, so the area is numb. If you would
              rather be sedated, IV sedation can be arranged
              {sedation ? (
                <>
                  {" "}
                  - <strong className="text-ink-900">{lowerFirst(sedation)}</strong>
                </>
              ) : null}
              . Your dentist will talk you through what to expect on the day and afterwards.
            </p>
            <ul className="mt-5 grid gap-2.5">
              {[
                "Tell the practice when you enquire, so it is planned for",
                "Nothing is booked at the consultation unless you want it",
                "The stages and the total cost are in writing first",
              ].map((point) => (
                <li key={point} className="flex gap-2.5 text-sm leading-relaxed text-ink-700">
                  <Check />
                  {point}
                </li>
              ))}
            </ul>
            <a
              href={ctaHref}
              className="mt-6 inline-flex min-h-12 items-center rounded-full bg-gold-500 px-6 text-sm font-semibold text-ink-900 transition-colors hover:bg-gold-600"
            >
              Ask a question first
            </a>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------- general dentistry */

type CareItem = { name: string; body: string; priceSlug: string; priceLabel?: string; href?: string };

const CARE: { group: string; intro: string; items: CareItem[] }[] = [
  {
    group: "Keeping teeth healthy",
    intro: "The visits that stop small problems becoming big ones.",
    items: [
      {
        name: "Check-ups",
        body: "An examination of your teeth and gums, with X-rays where they are needed.",
        priceSlug: "exam-existing",
      },
      {
        name: "Cleaning and polishing",
        body: "A scale and polish, with Airflow where it is needed.",
        priceSlug: "scale-polish",
      },
      {
        name: "Gum care",
        body: "Deep cleaning and periodontal treatment for gum disease.",
        priceSlug: "deep-cleaning",
      },
    ],
  },
  {
    group: "Repairing teeth",
    intro: "When a tooth is damaged, decayed or worn.",
    items: [
      {
        name: "Fillings",
        body: "White composite fillings for decayed or chipped teeth.",
        priceSlug: "white-filling",
      },
      {
        name: "Crowns",
        body: "A made-to-measure cap that protects a weakened tooth.",
        priceSlug: "crown-metal-ceramic",
        href: "/treatments/dental-crowns",
      },
      {
        name: "Root canal treatment",
        body: "Treatment to keep a tooth whose nerve is infected or damaged.",
        priceSlug: "rct-front",
        priceLabel: "Front tooth",
        href: "/treatments/root-canal",
      },
    ],
  },
  {
    group: "Urgent and surgical care",
    intro: "For a problem that will not wait, or a tooth that cannot be kept.",
    items: [
      {
        name: "Emergency appointments",
        body: "Phone during opening hours and you will be given the soonest suitable appointment.",
        priceSlug: "emergency-appointment",
        href: "/treatments/emergency-dentistry",
      },
      {
        name: "Extractions",
        body: "Routine and surgical removal of a tooth, under local anaesthetic.",
        priceSlug: "extraction-regular",
      },
      {
        name: "Wisdom teeth",
        body: "Assessment and removal of wisdom teeth, with imaging on site.",
        priceSlug: "extraction-wisdom",
        href: "/treatments/wisdom-teeth-removal",
      },
    ],
  },
];

/**
 * Everyday care, grouped the way a patient thinks about it - keep, repair, urgent - with
 * the published price on each line. Ends with the "in pain right now?" line: someone in
 * pain should phone, not fill in a form.
 */
export async function EverydayCare({
  ctaHref,
  links = true,
  tone = "white",
}: {
  ctaHref: string;
  links?: boolean;
  tone?: "white" | "tint";
}) {
  const prices = await getPrices(CARE.flatMap((group) => group.items.map((item) => item.priceSlug)));
  const emergency = pick(prices, "emergency-appointment");

  return (
    <Section tone={tone}>
      <Container width="wide">
        <SectionHeading
          eyebrow="Everyday care"
          title="Everything a family dentist does, in one practice"
          intro="Each line shows the practice's published price. If anything needs doing, you get the options and the cost in writing first."
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {CARE.map((group) => (
            <div
              key={group.group}
              className="rounded-[var(--radius-card)] border border-ink-200 bg-white p-6 shadow-[var(--shadow-soft)]"
            >
              <h3 className="font-display text-2xl leading-snug text-ink-900">{group.group}</h3>
              <p className="mt-1.5 text-sm text-ink-500">{group.intro}</p>
              <ul className="mt-4 divide-y divide-ink-100 border-t border-ink-100">
                {group.items.map((item) => {
                  const price = pick(prices, item.priceSlug);
                  return (
                    <li key={item.name} className="py-3.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        {links && item.href ? (
                          <Link href={item.href} className="font-semibold text-ink-900 underline decoration-brand-200 underline-offset-4 hover:text-brand-700">
                            {item.name}
                          </Link>
                        ) : (
                          <span className="font-semibold text-ink-900">{item.name}</span>
                        )}
                        {price ? (
                          <span className="whitespace-nowrap text-sm font-semibold text-brand-700">
                            {item.priceLabel ? `${item.priceLabel} ${lowerFirst(price)}` : price}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-ink-600">{item.body}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-card)] border border-urgent-600/20 bg-urgent-50 p-5 sm:p-6">
          <div>
            <h3 className="text-lg text-ink-900">In pain right now?</h3>
            <p className="mt-1 text-sm text-ink-700">
              Phone the practice rather than filling in a form
              {emergency ? `. An emergency appointment is ${emergency}.` : "."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={`tel:${site.phoneE164}`}
              className="inline-flex min-h-12 items-center rounded-full bg-urgent-600 px-6 text-sm font-semibold text-white"
            >
              Call {site.phone}
            </a>
            <a
              href={ctaHref}
              className="inline-flex min-h-12 items-center rounded-full border border-ink-300 bg-white px-6 text-sm font-semibold text-ink-800 hover:border-brand-300"
            >
              Not urgent? Request a call back
            </a>
          </div>
        </div>
      </Container>
    </Section>
  );
}
