"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cta, site } from "@/content/site";
import { track } from "@/lib/analytics";

/**
 * Scripted enquiry widget - a menu wearing a chat interface, not a chat.
 *
 * Every option lands on a real destination: the booking form with `?reason=` pre-filled
 * (the values come straight from content/booking.ts, so the form's select matches), or a
 * phone/WhatsApp/email link. There is no free-text input and no message ever gets "sent",
 * because nobody is staffing an inbox behind it - the header says so plainly. Someone in
 * pain typing into a dead chat box and waiting is the failure mode this avoids.
 *
 * NOTE ON WORDING: the reference this was modelled on offers "FREE consultations". LDIC's
 * own price list charges EUR 50-300 for consultations (only the PRSI exam is free, subject
 * to eligibility), so these labels deliberately do not promise a free appointment.
 */

type Option =
  | { label: string; href: string; tone?: "urgent"; external?: boolean; event?: () => void }
  | { label: string; next: StepId; tone?: "urgent" };

type StepId = "root" | "question" | "emergency";

const bookHref = (reason: string) => `${cta.book.href}?reason=${encodeURIComponent(reason)}`;

/**
 * What appears by itself, and when. One second after arrival a small one-line greeting
 * pops up beside the photo. Five seconds later, on a desktop, the full menu opens in its
 * place; a phone keeps the greeting (see the timers below for why). It happens once per
 * visit: closing either with the X or Escape keeps both away until the tab is closed.
 */
const GREETING_AFTER_MS = 1000;
const MENU_AFTER_MS = 6000;

/** The face on the launcher and in the menu header - supplied by the practice. */
const PHOTO = "/brand/talk-to-us.jpg";
/** Session-scoped, so a dismissal lasts the visit but doesn't follow them forever. */
const DISMISSED_KEY = "ldic:enquiry-dismissed";

/** `whatsapp` comes from /admin/settings; blank simply leaves that option out of the menu. */
export function EnquiryBot({ whatsapp = "" }: { whatsapp?: string }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<StepId>("root");
  const [greeting, setGreeting] = useState("Hello");
  const [badge, setBadge] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  /** Set once the visitor has opened or dismissed it - stops any pending auto-open. */
  const engagedRef = useRef(false);

  // Computed after mount: doing this during render would mismatch the server HTML.
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");
  }, []);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(DISMISSED_KEY) === "1";
    } catch {
      // Private mode / storage blocked - fall through and just behave as first visit.
    }
    if (dismissed) return;

    // Step 1, after one second: the one-line greeting beside the photo, on every device.
    const greetingTimer = window.setTimeout(() => {
      if (engagedRef.current) return;
      setBadge(true);
      setTeaser(true);
    }, GREETING_AFTER_MS);

    // Step 2, after six seconds: on a desktop the full menu opens by itself and replaces
    // the greeting (the practice's decision, 2026-12-04). It does not move focus - yanking
    // the caret out of whatever someone is reading is hostile, and keyboard users lose
    // their place. On a phone the same menu covers most of the screen, and Google marks a
    // page down for an overlay that hides its content on arrival, so phones keep the
    // greeting, which opens the menu with one tap.
    const menuTimer = window.setTimeout(() => {
      if (engagedRef.current) return;
      if (!window.matchMedia("(min-width: 1024px)").matches) return;
      setStep("root");
      setOpen(true);
      setBadge(false);
    }, MENU_AFTER_MS);

    return () => {
      window.clearTimeout(greetingTimer);
      window.clearTimeout(menuTimer);
    };
  }, []);

  // Someone who has started one of the site's quizzes is already talking to the practice:
  // take the greeting away so it never sits on top of the form they are filling in.
  useEffect(() => {
    function onQuizStarted() {
      engagedRef.current = true;
      setBadge(false);
      setTeaser(false);
    }
    window.addEventListener("ldic:quiz-started", onQuizStarted);
    return () => window.removeEventListener("ldic:quiz-started", onQuizStarted);
  }, []);

  /** Any deliberate open/close counts as engagement and suppresses the auto-open. */
  function markEngaged(persistDismissal: boolean) {
    engagedRef.current = true;
    setBadge(false);
    setTeaser(false);
    if (!persistDismissal) return;
    try {
      window.sessionStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Storage unavailable - worst case it may auto-open again on the next page.
    }
  }

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      // Clicking away just closes it. It is NOT treated as "go away for the whole visit":
      // a stray click while reading the page shouldn't silently kill the widget, which is
      // indistinguishable from it being broken.
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        markEngaged(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      // Escape is deliberate, so it counts as a real dismissal.
      if (event.key === "Escape") {
        setOpen(false);
        markEngaged(true);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const whatsappDigits = whatsapp.replace(/[^\d]/g, "");

  const steps: Record<StepId, { messages: string[]; options: Option[] }> = {
    root: {
      messages: [`${greeting} - welcome to ${site.shortName}.`, "What can we help you with?"],
      options: [
        { label: "Dental implants", href: bookHref("Implant consultation") },
        { label: "Braces or aligners", href: bookHref("Orthodontic consultation") },
        { label: "Cosmetic treatment", href: bookHref("Cosmetic consultation") },
        { label: "Check-up or hygiene", href: bookHref("General examination") },
        { label: "I'm a new patient", href: bookHref("New patient examination") },
        { label: "I'm not sure what I need", href: "/#finder" },
        { label: "I have a question", next: "question" },
        { label: "Dental emergency", next: "emergency", tone: "urgent" },
      ],
    },
    question: {
      messages: [
        "Happy to help.",
        `Reception answers Mon-Fri 9am-5:30pm. ${site.hoursNote}`,
      ],
      options: [
        {
          label: `Call ${site.phone}`,
          href: cta.call.href,
          event: () => track("phone_click", { cta_location: "enquiry-bot" }),
        },
        ...(whatsappDigits
          ? [
              {
                label: "Message us on WhatsApp",
                href: `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                  `Hi ${site.name}, I have a question.`,
                )}`,
                external: true,
                event: () => track("phone_click", { cta_location: "enquiry-bot-whatsapp" }),
              } as Option,
            ]
          : []),
        { label: `Email ${site.email}`, href: `mailto:${site.email}` },
        { label: "Read the FAQs", href: "/faqs" },
        { label: "Back", next: "root" },
      ],
    },
    emergency: {
      messages: [
        "If you are in pain, have swelling or have broken a tooth, phone the practice rather than waiting on an online request.",
      ],
      options: [
        {
          label: `Call ${site.phone} now`,
          href: cta.call.href,
          tone: "urgent",
          event: () => track("phone_click", { cta_location: "enquiry-bot-emergency" }),
        },
        { label: "Emergency dental care", href: cta.emergency.href },
        { label: "Back", next: "root" },
      ],
    },
  };

  const current = steps[step];

  function toggle() {
    const next = !open;
    setOpen(next);
    setStep("root");
    // Closing by hand is a dismissal; opening by hand just stops the auto-open.
    markEngaged(!next);
  }

  return (
    <div ref={rootRef} className="fixed bottom-28 left-3 z-40 lg:bottom-6 lg:left-6">
      {open ? (
        <div
          id="enquiry-panel"
          className="mb-3 flex w-[min(21rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[var(--radius-card)] border border-ink-100 bg-ink-50 shadow-[var(--shadow-lift)]"
        >
          <div className="flex items-center gap-3 bg-brand-800 px-4 py-3.5 text-white">
            <Avatar />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{site.name}</p>
              {/* Says plainly that this is a menu, not a person. */}
              <p className="text-[0.7rem] text-brand-200">Automated menu &middot; not a live chat</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                markEngaged(true);
              }}
              aria-label="Close"
              className="-mr-1 rounded-full p-1.5 text-brand-100 transition-colors hover:bg-white/10 hover:text-white"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="max-h-[min(28rem,60dvh)] overflow-y-auto p-4">
            <div key={step} className="grid gap-2.5">
              {current.messages.map((message, i) => (
                <div key={message} className="flex items-end gap-2">
                  <span className="shrink-0">{i === 0 ? <Avatar small /> : <span className="block h-7 w-7" />}</span>
                  <p
                    className="enquiry-msg max-w-[15rem] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink-700 shadow-[var(--shadow-soft)]"
                    style={{ animationDelay: `${i * 160}ms` }}
                  >
                    {message}
                  </p>
                </div>
              ))}

              <div
                className="enquiry-msg mt-1 grid gap-2 sm:grid-cols-2"
                style={{ animationDelay: `${current.messages.length * 160}ms` }}
              >
                {current.options.map((option) => {
                  const urgent = option.tone === "urgent";
                  const className = `rounded-xl border px-3 py-2.5 text-center text-[0.82rem] font-semibold leading-snug transition-colors ${
                    urgent
                      ? "border-urgent-100 bg-white text-urgent-700 hover:bg-urgent-50"
                      : "border-ink-200 bg-white text-ink-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
                  }`;

                  if ("next" in option) {
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setStep(option.next)}
                        className={className}
                      >
                        {option.label}
                      </button>
                    );
                  }

                  const isInternal = option.href.startsWith("/");
                  const shared = {
                    className,
                    onClick: () => {
                      option.event?.();
                      setOpen(false);
                    },
                  };

                  return isInternal ? (
                    <Link key={option.label} href={option.href} {...shared}>
                      {option.label}
                    </Link>
                  ) : (
                    <a
                      key={option.label}
                      href={option.href}
                      {...(option.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      {...shared}
                    >
                      {option.label}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {teaser && !open ? (
        <div className="enquiry-msg mb-3 flex w-[min(17rem,calc(100vw-1.5rem))] items-start gap-1 rounded-2xl rounded-bl-md border border-ink-100 bg-white p-1.5 shadow-[var(--shadow-lift)]">
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setStep("root");
              markEngaged(false);
            }}
            className="flex-1 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-brand-50"
          >
            <span className="block text-sm font-semibold text-ink-900">{greeting}! Can we help?</span>
            <span className="mt-0.5 block text-[0.82rem] leading-snug text-ink-600">
              Book a visit, ask about a treatment or get help with a dental emergency.
            </span>
          </button>
          <button
            type="button"
            onClick={() => markEngaged(true)}
            aria-label="Dismiss"
            className="rounded-full p-1.5 text-ink-400 transition-colors hover:bg-ink-50 hover:text-ink-700"
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      ) : null}

      {/* Two controls in one pill: the photo and "Talk to us" toggle the menu, the number
          dials. The number used to be inside the toggle, so tapping it opened a menu. */}
      <div className="relative flex w-fit items-center gap-3 rounded-full border border-brand-100 bg-white p-1.5 shadow-[var(--shadow-lift)] transition-transform hover:scale-[1.02] lg:pr-5">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="enquiry-panel"
        // The badge's "1" is visible inside this button, so the spoken name includes it.
        aria-label={open ? "Close enquiry menu" : badge ? "1 new message. Open enquiry menu" : "Open enquiry menu"}
        className="relative flex items-center rounded-full"
      >
        {badge ? (
          <span className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-urgent-600 text-[0.7rem] font-bold text-white shadow-sm">
            1<span className="sr-only"> new message</span>
          </span>
        ) : null}

        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white lg:h-14 lg:w-14">
          {open ? (
            <svg viewBox="0 0 20 20" fill="none" className="relative h-5 w-5" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-ping rounded-full bg-brand-500 opacity-40 [animation-duration:2.5s]"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- 6KB, fixed 48px */}
              <img
                src={PHOTO}
                alt=""
                width={56}
                height={56}
                className="relative h-full w-full rounded-full object-cover ring-2 ring-brand-200"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white"
              />
            </>
          )}
        </span>

      </button>

        {/* "Talk to us" opens the menu, like the photo; only the number itself dials. The
            whole label used to be the phone link, so on a desktop - where a tel: link does
            nothing visible - clicking the pill looked like a dead button. The label repeats
            the photo button, so it is kept out of the tab order and the accessibility tree. */}
        <div className="hidden text-left lg:block">
          <button
            type="button"
            onClick={toggle}
            tabIndex={-1}
            aria-hidden="true"
            className="block text-base font-bold leading-tight text-brand-700"
          >
            Talk to us
          </button>
          <a
            href={cta.call.href}
            onClick={() => track("phone_click", { cta_location: "enquiry-bot-launcher" })}
            className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-ink-900 hover:underline"
          >
            <span
              aria-hidden="true"
              className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-brand-600 text-white"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.6a1 1 0 01-.25 1z" />
              </svg>
            </span>
            {site.phone}
          </a>
        </div>

        {/* The practice's own logo, as in the artwork the practice supplied. Decorative here:
            the header already names the practice. Wide screens only - no room on a phone. */}
        <span aria-hidden="true" className="hidden border-l border-ink-100 pl-3 xl:block">
          {/* eslint-disable-next-line @next/next/no-img-element -- small, fixed size */}
          <img src="/brand/ldic-logo.png" alt="" width={57} height={36} loading="lazy" className="h-9 w-auto" />
        </span>
      </div>
    </div>
  );
}

/**
 * The photo the practice supplied for this widget. The menu header still says "Automated
 * menu - not a live chat" beside it: a face makes the widget friendlier, but nobody should
 * think they are typing to that person.
 */
function Avatar({ small = false }: { small?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 6KB, fixed size
    <img
      src={PHOTO}
      alt=""
      width={36}
      height={36}
      className={`shrink-0 rounded-full bg-white object-cover ${small ? "h-7 w-7" : "h-9 w-9"}`}
    />
  );
}
