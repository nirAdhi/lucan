"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { track } from "@/lib/analytics";
import { captureAttribution, readAttribution } from "@/lib/attribution";

/**
 * Multi-step enquiry quiz. One component, used by every landing page under /lp, by the
 * treatment pages and by the homepage "find your treatment" quiz; each passes in its own
 * questions.
 *
 * The mechanic: ask a short series of easy questions first and the contact details last.
 * Each answer is a small commitment, so by the time the form asks for a phone number the
 * visitor has already invested something - which converts far better than a cold "name,
 * email, message" box.
 *
 * Rules for the questions a page passes in:
 *
 *  - Ask what the patient wants and when, not how they feel. "Does it hurt to eat?" is
 *    health data under GDPR Article 9. The answers go to the practice only - never to an
 *    analytics or advertising platform (only the fact that a step happened is tracked).
 *  - Never promise something the practice does not offer. See the notes on each page.
 *
 * Submits to the /api/booking-requests intake, which has the honeypot, rate limiting,
 * validation and attribution handling. The answers travel as a list of question/answer
 * pairs and are shown with the enquiry at /admin/enquiries.
 */

export type Question = {
  /** The label the practice sees beside the answer. */
  key: string;
  /** Shown as the step heading. Kept conversational - this is a patient, not a form. */
  prompt: string;
  help?: string;
  options: string[];
  /**
   * One picture per option, in the same order. With these the options are drawn as large
   * tiles, two across, which is what makes the first step feel like a quiz and not a form.
   */
  icons?: QuizIcon[];
};

export type QuizIcon = "checkup" | "gap" | "straight" | "sparkle" | "chip" | "urgent";

/**
 * What the quiz suggests once it knows what the visitor is after. Plain data, so a server
 * page can build it (with real prices from the price list) and hand it to this component.
 */
export type Recommendation = {
  /** "Dental implants" */
  title: string;
  /** One or two sentences on why this fits. No promises about results. */
  body: string;
  /** "From EUR 1,400", read from the price list by the page. */
  price?: string;
  /** The treatment's page, offered once the enquiry is sent. */
  href?: string;
  /** Sent with the enquiry in place of the quiz's own reason/treatment. */
  reason: string;
  treatment: string;
  /** Urgent: lead with the phone number instead of the call-back form. */
  call?: boolean;
};

export type Recommend = {
  /** The `key` of the question whose answer picks the recommendation. */
  questionKey: string;
  byAnswer: Record<string, Recommendation>;
};

type Answers = Record<string, string>;
type Status = "idle" | "sending" | "sent";

export function EnquiryQuiz({
  questions,
  slug,
  reason,
  treatment,
  team = "the practice",
  id = "enquiry",
  submitLabel = "Request a call back",
  footnote = "A few quick questions, then the practice calls you back. No obligation.",
  source,
  recommend,
}: {
  questions: Question[];
  /** The landing page's slug - names this form in analytics. */
  slug: string;
  /** Must match an entry in content/booking.ts for the intake route to accept it. */
  reason: string;
  /** Treatment name, as the practice will see it on the enquiry. */
  treatment: string;
  /** Who calls back, as it reads after "from": "the implant team", "the practice". */
  team?: string;
  id?: string;
  /** The final button. Should name the offer the page is making. */
  submitLabel?: string;
  /** Under the first question - sets expectations for how long this takes. */
  footnote?: string;
  /** Names this form on the enquiry in the admin. Defaults to the landing page's. */
  source?: string;
  /** Show a suggested treatment on the last step, chosen by one of the answers. */
  recommend?: Recommend;
}) {
  const formSource = source ?? `quiz:lp-${slug}`;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const startedRef = useRef(false);
  /** True for the moment between a tap and the next question, so a double tap counts once. */
  const movingRef = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // First-touch UTM/gclid capture. The landing page is usually the first page of the visit,
  // so this is where the campaign information actually exists.
  useEffect(() => {
    captureAttribution();
  }, []);

  // Move focus to the new question so the step change is announced, not just painted.
  useEffect(() => {
    if (step > 0) headingRef.current?.focus();
  }, [step]);

  const totalSteps = questions.length + 1;
  const onContactStep = step === questions.length;
  const suggestion = recommend ? recommend.byAnswer[answers[recommend.questionKey] ?? ""] : undefined;

  const answer = useCallback(
    (question: Question, value: string) => {
      if (!startedRef.current) {
        startedRef.current = true;
        track("booking_started", { cta_location: formSource });
        // Tells the "Talk to us" greeting to get out of the way (layout/EnquiryBot).
        window.dispatchEvent(new Event("ldic:quiz-started"));
      }
      if (movingRef.current) return;
      movingRef.current = true;
      setAnswers((previous) => ({ ...previous, [question.key]: value }));
      // Hold for a beat so the visitor sees their choice light up before the next question.
      window.setTimeout(() => {
        movingRef.current = false;
        setStep((previous) => previous + 1);
      }, 220);
    },
    [formSource],
  );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setErrors({});

    const data = new FormData(event.currentTarget);
    const payload = {
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: String(data.get("email") ?? ""),
      reason: suggestion?.reason ?? reason,
      treatment: suggestion?.treatment ?? treatment,
      // "Yes" to "Are you already a patient?" is the only thing that makes this false.
      isNewPatient: answers["Existing patient"] !== "Yes",
      consent: data.get("consent") === "on",
      // The honeypot the intake route already checks. A real patient never sees this.
      company: String(data.get("company") ?? ""),
      answers: questions
        .filter((question) => answers[question.key])
        .map((question) => ({ question: question.key, answer: answers[question.key] })),
      source: formSource,
      page: window.location.pathname,
      attribution: readAttribution(),
    };

    if (!payload.consent) {
      setErrors({ consent: "Please confirm the practice can contact you about this." });
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/booking-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        ok: boolean;
        errors?: Record<string, string>;
        error?: string;
      };

      if (!response.ok || !result.ok) {
        setStatus("idle");
        if (result.errors) setErrors(result.errors);
        setFormError(
          result.error ??
            (result.errors ? "" : "Something went wrong. Please phone the practice."),
        );
        return;
      }

      setStatus("sent");
      track("lead_created", { cta_location: formSource, treatment: slug });
      track("booking_completed", { cta_location: formSource });
    } catch {
      setStatus("idle");
      setFormError(
        `We could not send that. Please phone the practice on ${site.phone} and we will book you in.`,
      );
    }
  }

  if (status === "sent") {
    return (
      <div
        id={id}
        className="rounded-[var(--radius-card)] border border-brand-200 bg-white p-8 text-center shadow-[var(--shadow-lift)]"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 12.5l5.2 5L20 7"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-brand-600"
            />
          </svg>
        </div>
        <h3 className="mt-5 text-2xl">Thanks - that's with the practice.</h3>
        <p className="mt-3 text-ink-600">
          Someone from {team} will call you back during opening hours, Monday to Friday, 9am
          to 5:30pm.
        </p>
        <p className="mt-5 text-sm text-ink-500">
          In a hurry?{" "}
          <a href={`tel:${site.phoneE164}`} className="font-semibold text-brand-700 underline">
            {site.phone}
          </a>
        </p>
        {suggestion?.href ? (
          <a
            href={suggestion.href}
            className="mt-5 inline-flex min-h-11 items-center rounded-full border border-brand-200 px-5 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50"
          >
            Read about {suggestion.title.charAt(0).toLowerCase() + suggestion.title.slice(1)}
            <span aria-hidden="true" className="ml-1.5">
              &rarr;
            </span>
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <div
      id={id}
      className="scroll-mt-28 overflow-hidden rounded-[var(--radius-card)] border border-ink-200 bg-white shadow-[var(--shadow-lift)]"
    >
      {/* Progress. aria-hidden because the heading below already says "Step N of M". */}
      <div aria-hidden="true" className="h-1.5 w-full bg-ink-100">
        <div
          className="h-full bg-brand-600 transition-[width] duration-300 ease-out"
          style={{ width: `${Math.round((step / totalSteps) * 100)}%` }}
        />
      </div>

      <div key={step} className="quiz-step p-5 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
          Step {step + 1} of {totalSteps}
        </p>

        {/* What they have said so far. Tap one to go back and change it. */}
        {step > 0 ? (
          <ul aria-label="Your answers so far" className="mt-3 flex flex-wrap gap-1.5">
            {questions.slice(0, step).map((question, index) =>
              answers[question.key] ? (
                <li key={question.key}>
                  <button
                    type="button"
                    onClick={() => setStep(index)}
                    aria-label={`${question.key}: ${answers[question.key]}. Change`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-brand-50 px-3 text-xs font-semibold text-brand-800 transition-colors hover:bg-brand-100"
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 12.5l5.2 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {answers[question.key]}
                  </button>
                </li>
              ) : null,
            )}
          </ul>
        ) : null}

        {onContactStep ? (
          <form onSubmit={submit} noValidate>
            {suggestion ? (
              <div className="mt-3 rounded-2xl border border-brand-100 bg-brand-50 p-4">
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-brand-700">
                  Based on your answers
                </p>
                <p className="mt-1 font-display text-xl leading-snug text-ink-900">
                  {suggestion.title}
                  {suggestion.price ? (
                    <span className="ml-2 whitespace-nowrap font-sans text-sm font-semibold text-brand-700">
                      {suggestion.price}
                    </span>
                  ) : null}
                </p>
                <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-600">{suggestion.body}</p>
                {suggestion.call ? (
                  <a
                    href={`tel:${site.phoneE164}`}
                    onClick={() => track("phone_click", { cta_location: formSource })}
                    className="mt-3 inline-flex min-h-11 items-center rounded-full bg-urgent-600 px-5 text-sm font-semibold text-white"
                  >
                    Call {site.phone} now
                  </a>
                ) : null}
              </div>
            ) : null}
            {/* h2, not h3: on the landing page this sits directly under the h1, and a
                skipped level is both an a11y audit failure and genuinely confusing for a
                screen-reader user navigating by heading. */}
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-2 text-2xl outline-none sm:text-3xl"
            >
              {suggestion?.call ? "Or ask for a call back" : "Where should the practice call you?"}
            </h2>
            <p className="mt-2 text-[0.95rem] text-ink-500">
              Your answers go to the practice and nowhere else. They are not used for
              advertising and are not shared with anyone.
            </p>

            {/* Honeypot: hidden from people, irresistible to form bots. */}
            <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
              <label htmlFor={`${id}-company`}>Company</label>
              <input id={`${id}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="mt-6 grid gap-4">
              <Field form={id} label="Your name" name="name" autoComplete="name" error={errors.name} />
              <Field
                form={id}
                label="Phone number"
                name="phone"
                type="tel"
                autoComplete="tel"
                error={errors.phone}
              />
              <Field
                form={id}
                label="Email (optional)"
                name="email"
                type="email"
                autoComplete="email"
                error={errors.email}
                required={false}
              />
            </div>

            <label className="mt-5 flex gap-3 text-sm text-ink-600">
              <input
                type="checkbox"
                name="consent"
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-brand-600)]"
              />
              <span>
                The practice may contact me about this enquiry. See the{" "}
                {/* Plain anchor: a next/link here would prefetch the privacy route's chunks
                    onto a page that is paid for by the byte. */}
                <a href="/privacy" className="text-brand-700 underline">
                  privacy notice
                </a>
                .
              </span>
            </label>
            {errors.consent ? (
              <p className="mt-1.5 text-sm text-urgent-700">{errors.consent}</p>
            ) : null}

            {formError ? (
              <p className="mt-4 rounded-xl bg-urgent-50 px-4 py-3 text-sm text-urgent-700">
                {formError}
              </p>
            ) : null}

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep((previous) => previous - 1)}
                className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink-500 transition-colors hover:text-ink-900"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={status === "sending"}
                className="flex-1 rounded-full bg-gold-500 px-6 py-3.5 font-semibold text-ink-900 transition-colors hover:bg-gold-600 disabled:opacity-60"
              >
                {status === "sending" ? "Sending..." : submitLabel}
              </button>
            </div>
          </form>
        ) : (
          <>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-2 text-2xl outline-none sm:text-3xl"
            >
              {questions[step].prompt}
            </h2>
            {questions[step].help ? (
              <p className="mt-2 text-[0.95rem] text-ink-500">{questions[step].help}</p>
            ) : null}

            <ul
              className={`mt-6 grid gap-2.5 ${questions[step].icons ? "grid-cols-2 sm:gap-3" : ""}`}
            >
              {questions[step].options.map((option, index) => {
                const selected = answers[questions[step].key] === option;
                const icon = questions[step].icons?.[index];
                const tone = selected
                  ? "border-brand-600 bg-brand-50 text-brand-800"
                  : "border-ink-200 text-ink-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800";
                return (
                  <li key={option}>
                    {icon ? (
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => answer(questions[step], option)}
                        className={`flex h-full min-h-28 w-full flex-col items-start justify-between gap-3 rounded-2xl border p-4 text-left text-[0.95rem] font-medium leading-snug transition-[colors,transform] active:scale-[0.97] ${tone}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                            selected ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700"
                          }`}
                        >
                          <Icon name={icon} />
                        </span>
                        {option}
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => answer(questions[step], option)}
                        className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-left font-medium transition-[colors,transform] active:scale-[0.99] ${tone}`}
                      >
                        {option}
                        <span
                          aria-hidden="true"
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                            selected ? "border-brand-600 bg-brand-600 text-white" : "border-ink-300 text-transparent"
                          }`}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                            <path d="M4 12.5l5.2 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>

            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((previous) => previous - 1)}
                className="mt-5 text-sm font-semibold text-ink-500 transition-colors hover:text-ink-900"
              >
                Back
              </button>
            ) : (
              <p className="mt-5 text-sm text-ink-400">{footnote}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** Simple line pictures for the tile options. Decorative: the label carries the meaning. */
function Icon({ name }: { name: QuizIcon }) {
  const common = {
    width: 28,
    height: 28,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  switch (name) {
    case "checkup":
      return (
        <svg {...common}>
          <rect x="5" y="4" width="14" height="17" rx="2.5" />
          <path d="M9 4h6v3H9z" />
          <path d="M8.5 13.5l2.5 2.5 4.5-5" />
        </svg>
      );
    case "gap":
      return (
        <svg {...common}>
          <rect x="2.5" y="7" width="5" height="10" rx="2" />
          <rect x="16.5" y="7" width="5" height="10" rx="2" />
          <rect x="9.5" y="7" width="5" height="10" rx="2" strokeDasharray="2.2 2.6" />
        </svg>
      );
    case "straight":
      return (
        <svg {...common}>
          <rect x="3" y="8" width="4" height="8" rx="1.5" />
          <rect x="10" y="8" width="4" height="8" rx="1.5" />
          <rect x="17" y="8" width="4" height="8" rx="1.5" />
          <path d="M2 12h20" />
        </svg>
      );
    case "sparkle":
      return (
        <svg {...common}>
          <path d="M10 3.5l1.9 5.1 5.1 1.9-5.1 1.9L10 17.5l-1.9-5.1L3 10.5l5.1-1.9z" />
          <path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
        </svg>
      );
    case "chip":
      return (
        <svg {...common}>
          <path d="M6 5h7l2 3.5L17.5 5H18a1 1 0 011 1v11a2 2 0 01-2 2H7a2 2 0 01-2-2V6a1 1 0 011-1z" />
        </svg>
      );
    case "urgent":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );
  }
}

function Field({
  form,
  label,
  name,
  type = "text",
  autoComplete,
  error,
  required = true,
}: {
  /** The quiz's id: keeps field ids unique when a page holds more than one quiz. */
  form: string;
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  error?: string;
  required?: boolean;
}) {
  const id = `${form}-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink-800">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        inputMode={type === "tel" ? "tel" : type === "email" ? "email" : undefined}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-base text-ink-900 outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100 ${
          error ? "border-urgent-600/50" : "border-ink-200"
        }`}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-urgent-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
