/**
 * Practice-wide facts (NAP, hours, CTAs).
 *
 * Everything here is sourced from the live LDIC website (ldic.ie) as of August 2026.
 * Anything the practice must confirm before launch is marked TODO(verify).
 * In Phase 2 this module is replaced by the `practices` / `locations` tables (PRD s57).
 */

export const site = {
  name: "Lucan Dental & Implantology Centre",
  shortName: "LDIC",
  legalName: "Lucan Dental & Implantology Centre",
  tagline: "Dentistry and implantology in the heart of Lucan Village",
  description:
    "Lucan Dental & Implantology Centre provides general, cosmetic, restorative and implant dentistry in Lucan Village, Co. Dublin. Book online or call (01) 628 1500.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://ldic.ie",
  locale: "en_IE",
  phone: "(01) 628 1500",
  phoneE164: "+35316281500",
  email: "info@ldic.ie",
  address: {
    // TODO(verify): confirm the exact street line and Eircode with the practice.
    // The live site states only "Carlaimar, Lucan Village (opposite AIB Bank)".
    // An Eircode is required for accurate LocalBusiness schema and Google Business Profile.
    street: "Carlaimar, Lucan Village",
    locality: "Lucan",
    region: "Co. Dublin",
    postalCode: "",
    countryCode: "IE",
    country: "Ireland",
    landmark: "Opposite AIB Bank",
  },
  // TODO(verify): replace with the practice's Google Business Profile coordinates.
  geo: { latitude: 53.3561, longitude: -6.4489 },
  /**
   * Neighbouring areas patients travel from. Feeds `areaServed` in the Dentist schema and
   * the "patients from nearby" note on the contact page - the honest way to be found for
   * "dentist near Clondalkin" without building a doorway page per town. Plain geography:
   * every one of these borders Lucan or is a short drive away.
   */
  nearbyAreas: [
    { name: "Lucan", county: "Co. Dublin" },
    { name: "Adamstown", county: "Co. Dublin" },
    { name: "Clondalkin", county: "Co. Dublin" },
    { name: "Palmerstown", county: "Co. Dublin" },
    // Across the Liffey, and across the county line - Kildare, not Dublin.
    { name: "Leixlip", county: "Co. Kildare" },
    { name: "Celbridge", county: "Co. Kildare" },
    { name: "Newcastle", county: "Co. Dublin" },
    { name: "Rathcoole", county: "Co. Dublin" },
    { name: "Saggart", county: "Co. Dublin" },
    { name: "Chapelizod", county: "Co. Dublin" },
  ] as readonly { name: string; county: string }[],
  /**
   * Approximate drive times to the practice, shown in the "Easy to reach" section
   * (components/sections/EasyToReach.tsx). Free-flowing traffic, rounded to the minute.
   * TODO(verify): have the practice sanity-check these before the page takes paid traffic -
   * a drive time is a claim a patient will test on the way to their first appointment.
   */
  driveTimes: [
    { area: "Adamstown", minutes: 4 },
    { area: "Leixlip", minutes: 5 },
    { area: "Palmerstown", minutes: 7 },
    { area: "Celbridge", minutes: 9 },
    { area: "Castleknock", minutes: 11 },
    { area: "Clondalkin", minutes: 12 },
  ] as readonly { area: string; minutes: number }[],
  maps: {
    // Query-based embed/link needs no API key and stays correct if the pin moves.
    query: "Lucan Dental & Implantology Centre, Lucan Village, Co. Dublin",
  },
  hours: [
    { label: "Monday", days: ["Monday"], opens: "09:00", closes: "17:30" },
    { label: "Tuesday", days: ["Tuesday"], opens: "09:00", closes: "17:30" },
    { label: "Wednesday", days: ["Wednesday"], opens: "09:00", closes: "17:30" },
    { label: "Thursday", days: ["Thursday"], opens: "09:00", closes: "17:30" },
    { label: "Friday", days: ["Friday"], opens: "09:00", closes: "17:30" },
  ],
  hoursNote: "Some Saturdays by appointment only.",
  cancellationNote:
    "The practice asks for at least 24 hours' notice to reschedule an appointment.",
  social: {
    /**
     * DEFAULTS ONLY. The live values are edited at /admin/settings and read through
     * content/settings.ts, which falls back to these when a setting is blank. Change them
     * there, not here - a value here needs a deploy, a value there is immediate.
     *
     * Facebook is a stand-in page supplied by the practice for now (the link on the old
     * ldic.ie was a truncated share URL). They will replace it in the admin later.
     */
    facebook: "https://www.facebook.com/profile.php?id=61570811887252" as string,
    instagram: "https://www.instagram.com/lucandentalimplantologycentre" as string,
  },
  // TODO(verify): WhatsApp Business number in E.164 (e.g. "+353871234567"). The practice
  // phone is a landline, so this needs to be whichever mobile actually has WhatsApp
  // Business on it. The rail's WhatsApp button renders only once this is set.
  whatsapp: "" as string,
  // TODO(verify): the practice's Google Place ID, e.g. from
  // https://developers.google.com/maps/documentation/places/web-service/place-id-finder.
  // GoogleRating fetches the live rating server-side from this - never a hardcoded number -
  // and renders nothing until it's set. Also needs a GOOGLE_PLACES_API_KEY env var.
  googlePlaceId: "" as string,
  /**
   * The practice's Google rating as last read by hand from its Google listing, shown while
   * the live feed above is not connected (lib/googleRating.ts). It is the figure Google
   * itself displays for the practice - read from the listing on 2026-12-01 - not an
   * estimate. It goes stale as reviews arrive: update it in /admin/settings, or connect
   * the Place ID and API key so it updates by itself. Set value to 0 to show no rating.
   */
  /**
   * The clinic tour in the "Inside the practice" section on the homepage: photographs of
   * the practice itself, one per stop, shown in this order (the way a patient walks in is
   * the natural one: outside, reception, a surgery, the CT scanner). Empty until the
   * practice supplies them: put the files in public/practice and list them here, e.g.
   *   { src: "/practice/reception.jpg", alt: "The reception desk and waiting area",
   *     label: "Reception", caption: "Where you check in. There is seating for..." }
   * `label` names the stop; `caption` is one sentence over the picture. Both are optional.
   * Landscape photos, about 1600px wide, under 300KB each. Captions state only what is
   * true of the room shown. Never stock images - see components/sections/InsideThePractice.tsx.
   */
  practicePhotos: [] as { src: string; alt: string; label?: string; caption?: string }[],
  /**
   * The short film in the "Inside the practice" section (components/sections/PracticeVideo.tsx).
   * Nothing is downloaded until a visitor presses play, so it does not slow the homepage.
   * Same Cloudinary delivery as the hero below: a re-encoded, width-capped copy, never the
   * master. `so_3` on the poster is the frame at 3s, the opening title card.
   *
   * NOT CLEARED FOR GO-LIVE. This file was supplied on 2026-12-04 as a stand-in "for now".
   * It is not footage of the practice: after the title card it is treatment animations
   * (veneers, bridge, root canal, braces) carrying a "Pardinas" watermark, i.e. another
   * clinic's animations. Before the site goes live either the practice shows it holds a
   * licence for them, or this is replaced with its own footage. Set src to "" to hide it.
   */
  practiceVideo: {
    src: "https://res.cloudinary.com/dsiratycd/video/upload/f_auto:video,q_auto,w_1280,c_limit/v1796393167/Lucan_Dental_Website_Short_f4hm6q.mp4" as string,
    poster:
      "https://res.cloudinary.com/dsiratycd/video/upload/so_3,f_auto,q_auto,w_1280,c_limit/v1796393167/Lucan_Dental_Website_Short_f4hm6q.jpg" as string,
    title: "A short film from the practice",
    seconds: 24,
  },
  googleRatingSnapshot: { value: 4.8, count: 79 } as { value: number; count: number },
  /**
   * Homepage hero backdrop (components/sections/VideoHero.tsx).
   *
   * Served from Cloudinary with delivery transformations in the URL rather than as a file
   * in public/, so the master upload stays untouched and the browser gets a right-sized,
   * re-encoded copy. The source master is 1920x1080 / 19s / 6.4MB, which is far too heavy
   * to put behind an H1; the transformations below do the work:
   *
   *   f_auto:video  negotiate the format (WebM to Chrome, MP4 to Safari)
   *   q_auto        quality by content, not a fixed bitrate
   *   w_*,c_limit   cap the width, never upscale
   *
   * Measured result: 6.4MB master -> 1.96MB. Only desktop loads it at all: on a throttled
   * mobile profile the video landed in the LCP window and, covering the same area as the
   * poster, became a second LCP candidate at 5.1s. Phones get the poster (12KB via
   * next/image) instead - see components/sections/HeroBackdrop.tsx.
   *
   * `so_2` on the poster is the frame at 2s - chosen because the subject sits right of
   * frame, leaving the clean left side under the headline.
   *
   * CONSENT: anyone identifiable in this footage needs documented consent or a stock
   * licence on file - the same rule content/stories.ts and the case-study gallery follow.
   */
  heroVideo: {
    src: "https://res.cloudinary.com/dsiratycd/video/upload/e_contrast:-25,e_brightness:18,f_auto:video,q_auto,w_1440,c_limit/v1788643812/Lucan_Dental_Dashboard_Loop_v2_muted_gvinva.mp4" as string,
    poster:
      "https://res.cloudinary.com/dsiratycd/video/upload/so_2,e_contrast:-25,e_brightness:18,f_jpg,q_auto,w_1600,c_limit/v1788643812/Lucan_Dental_Dashboard_Loop_v2_muted_gvinva.jpg" as string,
  },
} as const;

export const cta = {
  book: { label: "Book Appointment", href: "/book" },
  emergency: { label: "Emergency Dental Care", href: "/emergency-dentist-lucan" },
  call: { label: `Call ${site.phone}`, href: `tel:${site.phoneE164}` },
} as const;

/** Main navigation (PRD s5). */
export const mainNav = [
  { label: "Treatments", href: "/treatments" },
  { label: "New Patients", href: "/new-patients" },
  { label: "Our Team", href: "/our-team" },
  { label: "Pricing", href: "/pricing" },
  { label: "Patient Stories", href: "/patient-stories" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

/** Reasons-to-choose used on the homepage and treatment pages (PRD s6). */
export const whyChoose = [
  {
    title: "A specialist-led implant team",
    body: "Implant and gum surgery is carried out by dentists with postgraduate training in periodontology and oral surgery, alongside general and cosmetic dentists for everyday care.",
  },
  {
    title: "Diagnostics on site",
    body: "Digital X-rays, OPG and CT scanning are available in the practice, so planning does not require a separate trip elsewhere.",
  },
  {
    title: "Written treatment plans",
    body: "Options are explained and set out in writing, with prices, before treatment begins.",
  },
  {
    title: "Care for anxious patients",
    body: "Sedation dentistry is available, in a calm environment designed to make appointments easier.",
  },
  {
    title: "PRSI and children's care",
    body: "PRSI examinations and scale-and-polish are offered subject to eligibility, and the practice treats children as well as adults.",
  },
  {
    title: "In the centre of Lucan Village",
    body: "Opposite AIB Bank in Lucan Village, convenient for Lucan, Adamstown, Palmerstown, Clondalkin and Dublin West.",
  },
] as const;
