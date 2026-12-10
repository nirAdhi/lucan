"use client";

import { EnquiryQuiz, type Question } from "@/components/lp/EnquiryQuiz";

/**
 * The implant landing page's questions, on the shared enquiry form (EnquiryQuiz).
 *
 * Nothing here promises a free consultation. The practice charges for implant
 * consultations (see content/pricing), and the page says so.
 */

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

export function ImplantQuiz({
  submitLabel,
  footnote,
  source,
  id,
}: {
  /** The final button. Should name the offer the page is making. */
  submitLabel?: string;
  /** Under the first question - sets expectations for how long this takes. */
  footnote?: string;
  /** Names this form on the enquiry in the admin. */
  source?: string;
  id?: string;
}) {
  return (
    <EnquiryQuiz
      questions={QUESTIONS}
      slug="dental-implants"
      reason="Implant consultation"
      treatment="Dental Implants"
      team="the implant team"
      submitLabel={submitLabel}
      footnote={footnote}
      source={source}
      id={id}
    />
  );
}
