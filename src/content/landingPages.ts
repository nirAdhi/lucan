import type { Question } from "@/components/lp/EnquiryQuiz";

/**
 * Paid-traffic landing pages, one per advertised treatment, at /lp/<slug>.
 *
 * Each entry here is only what is SPECIFIC to an ad page: the headline, the enquiry
 * questions and which price leads. Everything else on the page - what the treatment is, the
 * steps, the prices, the clinicians, the FAQs - is read from the same content and database
 * the main site uses (content/treatments.ts, the price list, the team), so an ad page can
 * never say something the website does not.
 *
 * `slug` must match a treatment in content/treatments.ts.
 *
 * Dental implants are not in this list: that page is hand-built at app/lp/dental-implants.
 * Root canal treatment is not in this list either, on purpose - its page mentions an
 * endodontist and the practice has not yet confirmed one is available. Add it once that is
 * settled.
 *
 * RULES (the same ones the implant page follows):
 *  - No "free", no discount, no deadline, unless the practice confirms an offer reception
 *    will honour. Prices are never typed here; they are read from the price list by slug.
 *  - No claims about results ("perfect smile", "painless") and nothing about other clinics.
 *  - Questions ask what the patient wants and when - not about pain or symptoms.
 *
 * TO ADD A PAGE: copy an entry, change the slug and the words. Nothing else to wire up.
 */

export type LandingPage = {
  slug: string;
  /** Small label above the headline. */
  eyebrow: string;
  /** The headline in three parts; `accent` is set in italic brand colour. */
  headline: { before: string; accent: string; after: string };
  sub: string;
  /** The price shown in the pill under the headline: "<label> <price>". */
  pill: { label: string; priceSlug: string };
  /** Small floating badge on the form. A fixed value, or a price read from the list. */
  badge?: { label: string; value?: string; priceSlug?: string };
  /** Three prices shown large above the full table. */
  headlinePriceSlugs: string[];
  /** Who calls back, as it reads after "from". */
  team: string;
  /** Emergency page: the phone number leads, the form is the fallback. */
  callFirst?: boolean;
  questions: Question[];
  closing: { title: string; body: string };
};

const TIMING: Question = {
  key: "Timing",
  prompt: "When would you like to get started?",
  options: ["As soon as possible", "In the next 1-3 months", "In 3-6 months", "Just researching"],
};

const COSTS: Question = {
  key: "Costs",
  prompt: "Would you like the costs in writing before you commit?",
  help: "Every plan comes with written costs. Nothing is booked on the day.",
  options: ["Yes, send me the price list", "I'd rather discuss it in person"],
};

export const landingPages: LandingPage[] = [
  {
    // Everyday care. The questions are about the appointment - what, who for, when - and
    // deliberately not about symptoms.
    slug: "general-dentistry",
    eyebrow: "Check-ups & general dentistry",
    headline: { before: "Your regular dentist in", accent: "Lucan", after: "Village" },
    sub: "Check-ups, cleaning, fillings and everyday care for adults and children, at published prices.",
    pill: { label: "Exam and clean", priceSlug: "exam-and-clean" },
    badge: { label: "Check-up", priceSlug: "exam-existing" },
    headlinePriceSlugs: ["exam-existing", "exam-and-clean", "scale-polish"],
    team: "the practice",
    questions: [
      {
        key: "Appointment",
        prompt: "What would you like to book?",
        options: [
          "A check-up",
          "A check-up and clean",
          "A scale and polish",
          "A filling or repair",
          "I'm not sure yet",
        ],
      },
      {
        key: "Who for",
        prompt: "Who is the appointment for?",
        options: ["Me", "My child", "More than one of us"],
      },
      {
        key: "Existing patient",
        prompt: "Are you already a patient of the practice?",
        options: ["Yes", "No"],
      },
      {
        key: "PRSI",
        prompt: "Would you like the practice to check your PRSI entitlement?",
        help: "A PRSI exam and scale and polish are available once a year, subject to eligibility.",
        options: ["Yes please", "No thanks", "I'm not sure what I'm entitled to"],
      },
      {
        key: "Timing",
        prompt: "When would you like to come in?",
        options: ["This week", "In the next few weeks", "No rush"],
      },
      {
        key: "Best time",
        prompt: "What time of day suits you?",
        options: ["Morning", "Afternoon", "Any time"],
      },
    ],
    closing: {
      title: "Due a check-up?",
      body: "Answer a few questions and the practice will call you back to arrange a time.",
    },
  },
  {
    slug: "invisalign",
    eyebrow: "Invisalign & clear aligners",
    headline: { before: "Straighter teeth,", accent: "without", after: "fixed braces" },
    sub: "Clear, removable aligners, assessed, planned and reviewed at one practice in Lucan Village.",
    pill: { label: "Clear aligners", priceSlug: "clear-aligners" },
    badge: { label: "First consultation", priceSlug: "ortho-first-consultation" },
    headlinePriceSlugs: ["ortho-first-consultation", "ortho-assessment", "clear-aligners"],
    team: "the practice",
    questions: [
      {
        key: "Wants to change",
        prompt: "What would you like to change?",
        options: ["Crowded teeth", "Gaps between teeth", "Teeth that moved after braces", "I'm not sure yet"],
      },
      {
        key: "Braces before",
        prompt: "Have you had braces or aligners before?",
        options: ["Yes", "No"],
      },
      TIMING,
      COSTS,
    ],
    closing: {
      title: "Find out whether aligners suit your teeth",
      body: "A few questions, then the practice calls you back to arrange a first consultation.",
    },
  },
  {
    slug: "teeth-whitening",
    eyebrow: "Teeth whitening",
    headline: { before: "Professional whitening,", accent: "prescribed", after: "by a dentist" },
    sub: "In the surgery in one visit, or at home with trays made for your teeth. Your choice.",
    pill: { label: "Whitening in surgery", priceSlug: "whitening-surgery" },
    badge: { label: "Home kit", priceSlug: "whitening-home" },
    headlinePriceSlugs: ["whitening-surgery", "whitening-home", "whitening-topup"],
    team: "the practice",
    questions: [
      {
        key: "Preferred option",
        prompt: "Which would suit you better?",
        options: ["In the surgery, in one visit", "A home kit, at my own pace", "Not sure - advise me"],
      },
      {
        key: "Whitened before",
        prompt: "Have you had your teeth whitened before?",
        options: ["Yes", "No"],
      },
      {
        key: "Date in mind",
        prompt: "Is there a date you are working towards?",
        help: "A wedding, a holiday, photographs - it helps the practice plan the timing.",
        options: ["Yes, within a month", "Yes, in 1-3 months", "No date in mind"],
      },
    ],
    closing: {
      title: "Book your whitening appointment",
      body: "Three questions, then the practice calls you back to arrange a time.",
    },
  },
  {
    slug: "veneers",
    eyebrow: "Veneers",
    headline: { before: "Veneers,", accent: "planned", after: "before anything is permanent" },
    sub: "Ceramic or composite, with a mock-up so you can see the shape before a tooth is touched.",
    pill: { label: "Ceramic veneers", priceSlug: "veneers" },
    badge: { label: "Composite", priceSlug: "composite-bonding" },
    headlinePriceSlugs: ["veneers", "composite-bonding", "study-models"],
    team: "the practice",
    questions: [
      {
        key: "Wants to change",
        prompt: "What would you like to change?",
        options: ["The shape of my front teeth", "The colour", "Small gaps", "Chipped or worn edges"],
      },
      {
        key: "How many teeth",
        prompt: "How many teeth are you thinking about?",
        options: ["One or two", "Four to six", "A full smile", "Not sure"],
      },
      {
        key: "Material",
        prompt: "Which have you been considering?",
        help: "Ceramic is made in a laboratory; composite is built up at the chair, often in one visit.",
        options: ["Ceramic veneers", "Composite veneers", "Not sure - advise me"],
      },
      TIMING,
    ],
    closing: {
      title: "Talk through your options with a dentist",
      body: "Four questions, then the practice calls you back to arrange a cosmetic consultation.",
    },
  },
  {
    slug: "composite-bonding",
    eyebrow: "Composite bonding",
    headline: { before: "Chips, gaps and uneven edges,", accent: "reshaped", after: "in one visit" },
    sub: "Tooth-coloured composite, shaped at the chair and matched to your own teeth.",
    pill: { label: "Bonding", priceSlug: "composite-bonding" },
    badge: { label: "Edge bonding", priceSlug: "incisal-edge-bonding" },
    headlinePriceSlugs: ["composite-bonding", "incisal-edge-bonding"],
    team: "the practice",
    questions: [
      {
        key: "Wants fixed",
        prompt: "What would you like bonding to fix?",
        options: ["A chipped tooth", "Uneven or worn edges", "Small gaps", "A general tidy-up"],
      },
      {
        key: "How many teeth",
        prompt: "How many teeth are you thinking about?",
        options: ["One or two", "Four to six", "More", "Not sure"],
      },
      TIMING,
    ],
    closing: {
      title: "See what bonding could do for your teeth",
      body: "Three questions, then the practice calls you back to arrange a consultation.",
    },
  },
  {
    slug: "dentures",
    eyebrow: "Dentures",
    headline: { before: "Dentures", accent: "made to fit", after: "in Lucan" },
    sub: "Full and partial dentures in four designs, checked at a try-in before they are finished.",
    pill: { label: "Acrylic dentures", priceSlug: "denture-acrylic" },
    headlinePriceSlugs: ["denture-acrylic", "denture-flexible", "denture-chrome-cobalt"],
    team: "the practice",
    questions: [
      {
        key: "Looking for",
        prompt: "What are you looking for?",
        options: ["A full denture", "A partial denture", "A replacement for the one I have", "Not sure yet"],
      },
      {
        key: "Wears a denture now",
        prompt: "Do you wear a denture at the moment?",
        options: ["Yes", "No"],
      },
      {
        key: "Interested in implants",
        prompt: "Would you like to hear about implants as a fixed alternative?",
        help: "The practice plans and places implants too. There is no obligation either way.",
        options: ["Yes", "No", "Maybe"],
      },
      TIMING,
    ],
    closing: {
      title: "Talk to the practice about a new denture",
      body: "Four questions, then the practice calls you back to arrange an examination.",
    },
  },
  {
    slug: "dental-crowns",
    eyebrow: "Dental crowns",
    headline: { before: "A crown to", accent: "protect", after: "the tooth you have" },
    sub: "Metal ceramic, e.max or zirconium, chosen for the tooth, with a temporary while yours is made.",
    pill: { label: "Crowns", priceSlug: "crown-metal-ceramic" },
    headlinePriceSlugs: ["crown-metal-ceramic", "crown-full-ceramic", "crown-zirconium"],
    team: "the practice",
    questions: [
      {
        key: "Reason",
        prompt: "What brings you here?",
        options: [
          "A broken or cracked tooth",
          "A crown that has come off",
          "A tooth that had a root canal",
          "A dentist recommended a crown",
        ],
      },
      {
        key: "Which tooth",
        prompt: "Is it a front or a back tooth?",
        options: ["Front", "Back", "More than one tooth", "Not sure"],
      },
      TIMING,
    ],
    closing: {
      title: "Have the tooth looked at",
      body: "Three questions, then the practice calls you back to arrange an examination.",
    },
  },
  {
    slug: "wisdom-teeth-removal",
    eyebrow: "Wisdom teeth",
    headline: { before: "Wisdom teeth,", accent: "assessed", after: "and removed in Lucan" },
    sub: "Planned from OPG or CT imaging taken at the practice, by dentists trained in oral surgery.",
    pill: { label: "Wisdom tooth extraction", priceSlug: "extraction-wisdom" },
    badge: { label: "On site", value: "OPG & CT" },
    headlinePriceSlugs: ["extraction-wisdom", "opg", "iv-sedation"],
    team: "the practice",
    questions: [
      {
        key: "Needs",
        prompt: "What do you need?",
        options: [
          "A wisdom tooth assessed",
          "A tooth I have been told should come out",
          "A second opinion",
        ],
      },
      {
        key: "Recent X-ray",
        prompt: "Do you have a recent X-ray of the tooth?",
        help: "Not needed - imaging is taken here. It just saves repeating one.",
        options: ["Yes, from another dentist", "No", "Not sure"],
      },
      {
        key: "Sedation",
        prompt: "Would you like to hear about sedation?",
        options: ["Yes", "No", "Not sure"],
      },
      TIMING,
    ],
    closing: {
      title: "Have your wisdom tooth assessed",
      body: "Four questions, then the practice calls you back to arrange an assessment.",
    },
  },
  {
    slug: "emergency-dentistry",
    eyebrow: "Emergency dentist",
    headline: { before: "Dental emergency in Lucan?", accent: "Phone", after: "the practice first" },
    sub: "Urgent problems are triaged by phone, so you get the soonest suitable appointment.",
    pill: { label: "Emergency appointment", priceSlug: "emergency-appointment" },
    badge: { label: "On site", value: "X-ray, OPG & CT" },
    headlinePriceSlugs: ["emergency-appointment", "temporary-filling", "recement-crown"],
    team: "the practice",
    callFirst: true,
    questions: [
      {
        key: "How soon",
        prompt: "When do you need to be seen?",
        help: "If it cannot wait, phone the practice - it is quicker than this form.",
        options: ["Today if possible", "Tomorrow", "This week"],
      },
      {
        key: "Existing patient",
        prompt: "Are you already a patient of the practice?",
        options: ["Yes", "No"],
      },
    ],
    closing: {
      title: "Need to be seen soon?",
      body: "Phone the practice during opening hours, or leave your number and you will be called back.",
    },
  },
];

export function getLandingPage(slug: string): LandingPage | undefined {
  return landingPages.find((page) => page.slug === slug);
}
