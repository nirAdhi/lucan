/**
 * Structured data (PRD s26).
 *
 * All JSON-LD is generated from the content modules rather than pasted into pages, so a
 * change to a price, an opening hour or a dentist's role updates the markup everywhere it
 * appears. Every entity is given a stable @id so the graph nodes can reference each other.
 *
 * Note on FAQPage: Google narrowed FAQ rich-result eligibility in 2023, so this markup is
 * emitted for machine-readability, not on the assumption it will produce a rich result.
 */

import { site } from "@/content/site";
import type { Faq } from "@/content/faqs";
import type { Post } from "@/content/posts";
import type { TeamMember } from "@/content/team";
import type { Treatment } from "@/content/treatments";
import { absoluteUrl, type Crumb } from "@/lib/seo";

const PRACTICE_ID = `${absoluteUrl("/")}#dentist`;
const WEBSITE_ID = `${absoluteUrl("/")}#website`;

type Json = Record<string, unknown>;

const dayUri = (day: string) => `https://schema.org/${day}`;

/** The practice itself: a Dentist is a LocalBusiness and a MedicalBusiness in schema.org. */
export function practiceSchema(
  rating?: { value: number; count: number },
  /** From /admin/settings; falls back to content/site.ts so the schema never regresses. */
  social: { facebook: string; instagram: string; googlePlaceId?: string } = site.social,
): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Dentist",
    "@id": PRACTICE_ID,
    name: site.name,
    legalName: site.legalName,
    description: site.description,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/icon-512.png"),
    image: absoluteUrl("/brand/ldic-logo.png"),
    telephone: site.phoneE164,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      ...(site.address.postalCode ? { postalCode: site.address.postalCode } : {}),
      addressCountry: site.address.countryCode,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.geo.latitude,
      longitude: site.geo.longitude,
    },
    openingHoursSpecification: site.hours.map((slot) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: slot.days.map(dayUri),
      opens: slot.opens,
      closes: slot.closes,
    })),
    // Named neighbouring areas, not just "Lucan": this is what a "dentist near Clondalkin"
    // query matches against. Kept to places that genuinely border the practice.
    areaServed: [
      ...site.nearbyAreas.map((area) => ({ "@type": "Place", name: `${area.name}, ${area.county}` })),
      { "@type": "Place", name: "Dublin West" },
    ],
    medicalSpecialty: "Dentistry",
    currenciesAccepted: "EUR",
    // Ties the website entity to the Google Business Profile listing, which is what the
    // Local Pack actually ranks. Only emitted once the Place ID is entered in /admin.
    ...(social.googlePlaceId
      ? { hasMap: `https://www.google.com/maps/place/?q=place_id:${social.googlePlaceId}` }
      : {}),
    // aggregateRating is only ever the live Google figure (see lib/googleRating.ts) -
    // omitted entirely rather than estimated when no rating has been fetched.
    ...(rating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: rating.value,
            reviewCount: rating.count,
          },
        }
      : {}),
    ...(social.facebook || social.instagram
      ? { sameAs: [social.facebook, social.instagram].filter(Boolean) }
      : {}),
  };
}

export function websiteSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: site.name,
    url: absoluteUrl("/"),
    inLanguage: "en-IE",
    publisher: { "@id": PRACTICE_ID },
  };
}

export function breadcrumbSchema(trail: Crumb[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function treatmentSchema(treatment: Treatment): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(`/treatments/${treatment.slug}`)}#service`,
    name: treatment.name,
    serviceType: treatment.name,
    description: treatment.seo.description,
    url: absoluteUrl(`/treatments/${treatment.slug}`),
    provider: { "@id": PRACTICE_ID },
    areaServed: { "@type": "Place", name: "Lucan, Co. Dublin" },
    audience: { "@type": "Patient" },
  };
}

export function faqSchema(faqs: Faq[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function personSchema(member: TeamMember): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${absoluteUrl(`/our-team/${member.slug}`)}#person`,
    name: member.name,
    jobTitle: member.role,
    description: member.summary,
    url: absoluteUrl(`/our-team/${member.slug}`),
    worksFor: { "@id": PRACTICE_ID },
    ...(member.qualifications ? { honorificSuffix: member.qualifications } : {}),
    knowsAbout: member.specialities,
  };
}

/**
 * `author` is the resolved team member when the post names one. A Person with a URL the
 * crawler can follow to a profile page is the E-E-A-T signal for health content; the
 * Organization fallback is kept for practice-process posts nobody in particular wrote.
 */
export function articleSchema(post: Post, author?: TeamMember): Json {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: post.title,
    description: post.excerpt,
    url,
    image: absoluteUrl("/opengraph-image"),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    author: author
      ? {
          "@type": "Person",
          "@id": `${absoluteUrl(`/our-team/${author.slug}`)}#person`,
          name: author.name,
          jobTitle: author.role,
          url: absoluteUrl(`/our-team/${author.slug}`),
          worksFor: { "@id": PRACTICE_ID },
        }
      : { "@type": "Organization", "@id": PRACTICE_ID, name: post.author },
    publisher: {
      "@type": "Organization",
      "@id": PRACTICE_ID,
      name: site.name,
      logo: { "@type": "ImageObject", url: absoluteUrl("/brand/icon-512.png") },
    },
    inLanguage: "en-IE",
    articleSection: post.category,
    isAccessibleForFree: true,
  };
}
