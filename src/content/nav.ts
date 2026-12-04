import { site } from "@/content/site";

/**
 * The header menus (components/layout/SiteHeader.tsx), in the order a patient asks their
 * questions: what do you treat, who are you, what do I need to know, what does it cost,
 * how do I reach you.
 *
 * Every page on the site is reachable from here, and each page appears in ONE place - a
 * link in the bar is not repeated inside a menu. The desktop bar and the mobile menu both
 * read this file, so they cannot drift apart.
 */

export type NavLink = { label: string; href: string; note?: string };
export type NavGroup = { label: string; href: string; links: NavLink[] };

/**
 * One service in the Treatments menu.
 *  - `page`: the service has its own page on this site.
 *  - `prices`: no page yet, but it is on the price list - links to that section.
 *  - neither: listed so patients know the practice does it; plain text, no link.
 */
export type ServiceLink = { label: string; page?: string; prices?: string };
export type ServiceGroup = { title: string; services: ServiceLink[] };

/**
 * Everything the practice offers, exactly as the practice lists it on ldic.ie/our-services
 * (read 2026-12-03): the same seven groups, the same names, the same order. Only the
 * links are ours. "Preventive and restorative education" is left out of the menu - it is
 * not something a patient books.
 */
export const serviceGroups: ServiceGroup[] = [
  {
    title: "Preventive care",
    services: [
      { label: "Routine dental check-ups", prices: "general-dentistry" },
      { label: "Professional teeth cleaning & polishing", prices: "cleaning-and-whitening" },
      { label: "Oral cancer screening" },
      { label: "Fluoride treatments" },
      { label: "Dental sealants", prices: "childrens-treatments" },
      { label: "Fillings", prices: "fillings-and-restorations" },
    ],
  },
  {
    title: "Cosmetic dentistry",
    services: [
      { label: "Teeth whitening", page: "teeth-whitening" },
      { label: "Veneers", page: "veneers" },
      { label: "Crowns and bridges", page: "dental-crowns" },
      { label: "Smile makeovers" },
      { label: "Composite bonding", page: "composite-bonding" },
    ],
  },
  {
    title: "Restorative dentistry",
    services: [
      { label: "Dental implants", page: "dental-implants" },
      { label: "Dentures (full & partial)", page: "dentures" },
      { label: "Root canal therapy", page: "root-canal" },
      { label: "Inlays and onlays" },
    ],
  },
  {
    title: "Orthodontics",
    services: [
      { label: "Traditional braces", prices: "orthodontics" },
      { label: "Clear aligners (Invisalign)", page: "invisalign" },
      { label: "Retainers", prices: "general-dentistry" },
    ],
  },
  {
    title: "Oral surgery & advanced care",
    services: [
      { label: "Wisdom teeth removal", page: "wisdom-teeth-removal" },
      { label: "Bone grafting", prices: "other-surgery" },
      { label: "Gum surgery", prices: "other-surgery" },
      { label: "Apicoectomy" },
      { label: "Oral pathology assessments", prices: "other-surgery" },
      { label: "Teeth extractions", prices: "extractions" },
    ],
  },
  {
    title: "Periodontal & gum care",
    services: [
      { label: "Deep cleaning (scaling & root planing)", prices: "cleaning-and-whitening" },
      { label: "Gum disease management", prices: "cleaning-and-whitening" },
      { label: "Periodontal maintenance" },
    ],
  },
  {
    title: "Other services",
    services: [
      { label: "Emergency dental care", page: "emergency-dentistry" },
      { label: "Sedation for anxious patients", prices: "other-surgery" },
      { label: "Digital X-rays", prices: "general-dentistry" },
      { label: "TMJ / TMD treatment" },
    ],
  },
];

/** Where a service's link goes, or undefined for a service with nothing to link to. */
export function serviceHref(service: ServiceLink): string | undefined {
  if (service.page) return `/treatments/${service.page}`;
  if (service.prices) return `/pricing#${service.prices}`;
  return undefined;
}

export const navGroups: NavGroup[] = [
  {
    label: "About",
    href: "/about",
    links: [
      { label: "The practice", href: "/about", note: "Who we are and how we work" },
      { label: "Our team", href: "/our-team", note: "The dentists who will treat you" },
      // Add back once the first consented story is published in the admin - the page is
      // an empty placeholder until then:
      // { label: "Patient stories", href: "/patient-stories", note: "In patients' own words" },
      { label: "Blog", href: "/blog", note: "Advice from the practice" },
    ],
  },
  {
    label: "Patients",
    href: "/new-patients",
    links: [
      { label: "New patients", href: "/new-patients", note: "What to expect at a first visit" },
      { label: "FAQs", href: "/faqs", note: "Common questions, answered" },
      { label: "PRSI & payment options", href: "/pricing#costs-and-prsi", note: "Free check-up and €15 cleaning if eligible" },
      { label: "Emergency dentist", href: "/emergency-dentist-lucan", note: "Pain, swelling or a broken tooth" },
    ],
  },
  {
    label: "Contact",
    href: "/contact",
    links: [
      { label: "Contact us", href: "/contact", note: "Phone, email and opening hours" },
      { label: "Find us in Lucan", href: "/locations/lucan", note: site.address.landmark },
      { label: "Book an appointment", href: "/book", note: "Request a time online" },
    ],
  },
];

/**
 * Single links that sit in the bar. `short` is used between the lg and xl breakpoints,
 * where the bar is at its tightest.
 */
export const navHome: NavLink = { label: "Home", href: "/" };
export const navDirect: (NavLink & { short?: string })[] = [
  { label: "Pricing", href: "/pricing" },
  { label: "Dentist referrals", short: "Referrals", href: "/dentist-referrals" },
];
