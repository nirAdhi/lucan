"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { track } from "@/lib/analytics";
import { captureAttribution, readAttribution } from "@/lib/attribution";

/**
 * Multi-step implant enquiry.
 *
 * The mechanic is the one thing worth taking from the agency's reference pages: ask a short
 * series of easy questions first and the contact details last. Each answer is a small
 * commitment, so by the time the form asks for a phone number the visitor has already
 * invested something - which converts far better than a cold "name, email, message" box.
 *
 * Two deliberate departures from those examples:
 *
 *  - The questions avoid symptoms. "Does it hurt to eat?" and "does it affect your
 *    confidence?" are health data under GDPR Article 9, and theirs flow into a page that
 *    also carries advertising tags. These questions establish what the patient wants
 *    replaced and when, which is what the practice actually needs to triage the enquiry,
 *    and the answers go to the practice only - never to an analytics or ad platform.
 *  - Nothing here promises a free consultation. The practice charges for implant
 *    consultations (see content/pricing), and the page says so.
 *
 * Submits to the existing /api/booking-requests intake, which already has the honeypot,
 * rate limiting, validation and attribution handling - no new endpoint needed.
 */

type Question = {
  key: string;
  /** Shown as the step heading. Kept conversational - this is a patient, not a form. */
  prompt: string;
  help?: string;
  options: string[];
};

const QUESTIONS: Question[] = [
  {
    key: "What needs replacing",
    prompt: "What are you looking to replace?",
    options: [
      "A single missing tooth",
      "Several missing teeth",
      "All teeth in a jaw",
      "A denture that moves",
    ],
  },
  {
    key: "How long",
    prompt: "How long has the gap been there?",
    help: "A rough answer is fine - it helps the team know what to plan for.",
    options: ["Less than 6 months", "6 months to 2 years", "2 to 5 years", "More than 5 years"],
  },
  {
    key: "Current solution",
    prompt: "What are you using at the moment?",
    options: ["Nothing", "A denture", "A bridge", "Something else"],
  },
  {
    key: "Bone graft",
    prompt: "Has another dentist mentioned a bone graft or sinus lift?",
    help: "Not a problem either way - both are done on site. We just plan differently.",
    options: ["Yes", "No", "I'm not sure"],
  },
  {
    key: "Timing",
    prompt: "When would you like to get started?",
    options: ["As soon as possible", "In the next 1-3 months", "In 3-6 months", "Just researching"],
  },
  {
    key: "Payment",
    prompt: "Would you like the costs broken down before you commit?",
    help: "Every plan comes with written costs. Nothing is booked on the day.",
    options: ["Yes, send me the full price list", "I'd rather discuss it in person"],
  },
];

type Answers = Record<string, string>;
type Status = "idle" | "sending" | "sent";

export function ImplantQuiz({
  id = "enquiry",
  submitLabel = "Request a call back",
  footnote = "Six quick questions. No cost, no obligation.",
}: {
  id?: string;
  /** The final button. Should name the offer the page is making. */
  submitLabel?: string;
  /** Under the first question - sets expectations for how long this takes. */
  footnote?: string;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const startedRef = useRef(false);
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

  const totalSteps = QUESTIONS.length + 1;
  const onContactStep = step === QUESTIONS.length;

  const answer = useCallback(
    (question: Question, value: string) => {
      if (!startedRef.current) {
        startedRef.current = true;
        track("booking_started", { cta_location: "lp-implants-quiz" });
      }
      setAnswers((previous) => ({ ...previous, [question.key]: value }));
      setStep((previous) => previous + 1);
    },
    [],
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
      // Must match an entry in content/booking.ts for the intake route to accept it.
      reason: "Implant consultation",
      treatment: "Dental Implants",
      isNewPatient: true,
      consent: data.get("consent") === "on",
      // The honeypot the intake route already checks. A real patient never sees this.
      company: String(data.get("company") ?? ""),
      message: QUESTIONS.map((question) => `${question.key}: ${answers[question.key] ?? "-"}`).join(
        "\n",
      ),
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
      track("lead_created", { cta_location: "lp-implants-quiz", treatment: "dental-implants" });
      track("booking_completed", { cta_location: "lp-implants-quiz" });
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
          Someone from the implant team will call you back during opening hours, Monday to
          Friday, 9am to 5:30pm.
        </p>
        <p className="mt-5 text-sm text-ink-500">
          In a hurry?{" "}
          <a href={`tel:${site.phoneE164}`} className="font-semibold text-brand-700 underline">
            {site.phone}
          </a>
        </p>
      </div>
    );
  }

  return (
    <div
      id={id}
      className="overflow-hidden rounded-[var(--radius-card)] border border-ink-200 bg-white shadow-[var(--shadow-lift)]"
    >
      {/* Progress. aria-hidden because the heading below already says "Step N of M". */}
      <div aria-hidden="true" className="h-1.5 w-full bg-ink-100">
        <div
          className="h-full bg-brand-600 transition-[width] duration-300 ease-out"
          style={{ width: `${Math.round((step / totalSteps) * 100)}%` }}
        />
      </div>

      <div className="p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
          Step {step + 1} of {totalSteps}
        </p>

        {onContactStep ? (
          <form onSubmit={submit} noValidate>
            {/* h2, not h3: on the landing page this sits directly under the h1, and a
                skipped level is both an a11y audit failure and genuinely confusing for a
                screen-reader user navigating by heading. */}
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-2 text-2xl outline-none sm:text-3xl"
            >
              Where should the practice call you?
            </h2>
            <p className="mt-2 text-[0.95rem] text-ink-500">
              Your answers go to the implant team at the practice. They are not used for
              advertising and are not shared with anyone else.
            </p>

            {/* Honeypot: hidden from people, irresistible to form bots. */}
            <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
              <label htmlFor="lp-company">Company</label>
              <input id="lp-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="mt-6 grid gap-4">
              <Field label="Your name" name="name" autoComplete="name" error={errors.name} />
              <Field
                label="Phone number"
                name="phone"
                type="tel"
                autoComplete="tel"
                error={errors.phone}
              />
              <Field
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
              {QUESTIONS[step].prompt}
            </h2>
            {QUESTIONS[step].help ? (
              <p className="mt-2 text-[0.95rem] text-ink-500">{QUESTIONS[step].help}</p>
            ) : null}

            <ul className="mt-6 grid gap-2.5">
              {QUESTIONS[step].options.map((option) => {
                const selected = answers[QUESTIONS[step].key] === option;
                return (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => answer(QUESTIONS[step], option)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-left font-medium transition-colors ${
                        selected
                          ? "border-brand-300 bg-brand-50 text-brand-800"
                          : "border-ink-200 text-ink-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
                      }`}
                    >
                      {option}
                      <span aria-hidden="true" className="text-brand-500">
                        &rarr;
                      </span>
                    </button>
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

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  error,
  required = true,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  error?: string;
  required?: boolean;
}) {
  const id = `lp-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink-800">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-ink-900 outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100 ${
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
