"use client";

import Image from "next/image";
import { site } from "@/content/site";
import { track } from "@/lib/analytics";

/**
 * Header, sticky mobile bar and footer for a paid landing page.
 *
 * The header carries no navigation on purpose. On a page bought with ad spend, every link
 * that is not the call to action is a way to lose the click - which is the one point in the
 * agency's proposal that is unarguable. The logo is not a link home for the same reason.
 *
 * The footer keeps the links a healthcare page genuinely needs: the privacy notice (the
 * enquiry form points at it) and the practice's real address, so the page can be shown to
 * be a real clinic rather than a lead-generation front.
 */

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-6 lg:px-8">
        <Image
          src="/brand/ldic-logo.png"
          alt={site.name}
          width={230}
          height={144}
          priority
          sizes="(min-width: 1024px) 72px, 64px"
          className="h-10 w-auto lg:h-11"
        />

        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-ink-500 sm:inline">Mon-Fri, 9am-5:30pm</span>
          <a
            href={`tel:${site.phoneE164}`}
            onClick={() => track("phone_click", { cta_location: "lp-header" })}
            className="rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
          >
            {site.phone}
          </a>
        </div>
      </div>
    </header>
  );
}

/** A large "call the practice" button for the body of a page, with the click counted. */
export function LandingCallButton({ location }: { location: string }) {
  return (
    <a
      href={`tel:${site.phoneE164}`}
      onClick={() => track("phone_click", { cta_location: location })}
      className="inline-flex items-center gap-2.5 rounded-full bg-brand-700 px-7 py-4 text-lg font-semibold text-white transition-colors hover:bg-brand-800"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      Call {site.phone}
    </a>
  );
}

/**
 * Mobile-only bar pinned to the bottom. Paid traffic is overwhelmingly mobile, and on a
 * long page the hero call to action scrolls away within one swipe.
 */
export function LandingStickyBar({
  target = "#enquiry",
  label = "Request a call back",
}: {
  target?: string;
  label?: string;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 p-3 backdrop-blur lg:hidden">
      <div className="flex gap-2">
        <a
          href={`tel:${site.phoneE164}`}
          onClick={() => track("phone_click", { cta_location: "lp-sticky" })}
          className="flex-1 rounded-full border border-ink-200 px-4 py-3 text-center text-sm font-semibold text-ink-800"
        >
          Call the practice
        </a>
        <a
          href={target}
          onClick={() => track("book_click", { cta_location: "lp-sticky" })}
          className="flex-[1.3] rounded-full bg-gold-500 px-4 py-3 text-center text-sm font-semibold text-ink-900"
        >
          {label}
        </a>
      </div>
    </div>
  );
}

export function LandingFooter() {
  return (
    // pb-24 clears the sticky bar above, which would otherwise cover the legal links.
    <footer className="border-t border-ink-100 bg-ink-50 py-10 pb-24 lg:pb-10">
      <div className="mx-auto w-full max-w-6xl px-5 text-sm text-ink-500 sm:px-6 lg:px-8">
        <p className="font-semibold text-ink-800">{site.name}</p>
        <p className="mt-1">
          {site.address.street}, {site.address.locality}, {site.address.region} &middot;{" "}
          <a href={`tel:${site.phoneE164}`} className="hover:underline">
            {site.phone}
          </a>
        </p>
        {/* Plain anchors, not next/link: a <Link> prefetches its target's route chunks when
            it scrolls into view, which on this page meant downloading the main site's
            layout and homepage JavaScript for two exit links almost nobody clicks. These
            are exits - a full navigation is exactly right. */}
        <p className="mt-4">
          <a href="/privacy" className="hover:underline">
            Privacy notice
          </a>
          <span aria-hidden="true" className="mx-2">
            &middot;
          </span>
          <a href="/" className="hover:underline">
            Main website
          </a>
        </p>
        <p className="mt-4 text-xs text-ink-400">
          Dental treatment outcomes vary from patient to patient. Any treatment plan and its
          costs are confirmed in writing after a clinical assessment.
        </p>
      </div>
    </footer>
  );
}
