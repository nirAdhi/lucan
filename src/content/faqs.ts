/**
 * Practice-level FAQs (PRD s7, s48).
 *
 * Answers are drawn from published practice information (hours, prices, policies on
 * ldic.ie as of August 2026). Treatment-specific FAQs live with each treatment in
 * content/treatments.ts so that the FAQPage schema on a treatment page stays about that
 * treatment.
 */

export type Faq = { question: string; answer: string };

export type FaqGroup = { slug: string; title: string; faqs: Faq[] };

/** Shown on the homepage (PRD s7) - kept short and booking-oriented. */
export const homepageFaqs: Faq[] = [
  {
    question: "How do I book an appointment?",
    answer:
      "You can request an appointment online at any time and the practice will confirm it with you, or phone (01) 628 1500 during opening hours. New patients are welcome.",
  },
  {
    question: "Where is the practice?",
    answer:
      "Lucan Dental & Implantology Centre is in Lucan Village, Co. Dublin, opposite AIB Bank.",
  },
  {
    question: "What are the opening hours?",
    answer:
      "Monday to Friday, 9am to 5:30pm, with some Saturdays by appointment only.",
  },
  {
    question: "How much is a check-up?",
    answer:
      "A general dentist exam is €60 for existing patients, or €110 with teeth cleaning. A PRSI exam is free once per year, subject to eligibility. The full price list is published on the pricing page.",
  },
  {
    question: "Do you treat dental emergencies?",
    answer:
      "Yes. An emergency appointment is €100. Phone (01) 628 1500 so the problem can be triaged and you can be given the soonest suitable appointment.",
  },
  {
    question: "Do you take children?",
    answer:
      "Yes. A child's exam is €50, or €80 with an X-ray and prescription, and fissure sealants are €50 per tooth.",
  },
];

export const faqGroups: FaqGroup[] = [
  {
    slug: "appointments",
    title: "Appointments",
    faqs: [
      {
        question: "Are you taking new patients?",
        answer:
          "Yes. The practice welcomes new patients. You can request an appointment online or phone (01) 628 1500.",
      },
      {
        question: "What happens at a first appointment?",
        answer:
          "Your dentist takes time to listen to your concerns, examines your teeth and gums, explains the options and provides a clear, written treatment plan.",
      },
      {
        question: "What if I need to change my appointment?",
        answer:
          "The practice asks for at least 24 hours' notice to reschedule. Late cancellation or non-attendance fees may otherwise apply.",
      },
      {
        question: "Can I ask for a particular dentist?",
        answer:
          "Yes. You can request a specific dentist when you book, or leave it open and the practice will offer the earliest suitable appointment.",
      },
      {
        question: "Do you see patients on Saturdays?",
        answer: "Some Saturdays, by appointment only. Regular hours are Monday to Friday, 9am to 5:30pm.",
      },
    ],
  },
  {
    slug: "costs-and-prsi",
    title: "Costs, PRSI and payment",
    faqs: [
      {
        question: "Are your prices published?",
        answer:
          "Yes. The full price list is on the pricing page. Prices there are a guide - a written plan with the final cost is provided after an examination.",
      },
      {
        question: "What does PRSI cover?",
        answer:
          "PRSI entitlements are subject to eligibility. The practice lists a free general dentist exam once per year and a scale and polish at €15 under PRSI. Bring your PPS number and the practice will check your eligibility.",
      },
      {
        question: "Will I know the cost before treatment starts?",
        answer:
          "Yes. Treatment plans are provided in writing, with costs, before treatment begins.",
      },
      {
        question: "Can I spread the cost of treatment?",
        answer:
          "Yes, flexible payment plans are available. Treatment that runs over several visits can be paid in instalments as it progresses - implant treatment can often be paid in 2 to 3 instalments, and orthodontic treatment lasting 12 months can be divided into 12 monthly payments collected at each appointment. Mastercard Instalments and short-term dental loans from An Post are other options. Ask reception which would suit your treatment plan.",
      },
      {
        question: "Do you charge for X-rays separately?",
        answer:
          "Yes. A small X-ray is €40, an OPG is €60 and a CT scan is €120. Some consultations are priced with imaging included - for example a consultation with OPG at €90.",
      },
    ],
  },
  {
    slug: "nervous-patients",
    title: "Nervous patients",
    faqs: [
      {
        question: "I am very anxious about the dentist. Can you help?",
        answer:
          "Yes. The practice offers sedation dentistry for anxious patients, and the surgery environment has been set up to be calmer, with gentle scents and soothing background sound. Tell the practice when you book so enough time is allowed.",
      },
      {
        question: "Is sedation available?",
        answer:
          "IV sedation is available from €350 and is arranged in advance as part of your treatment plan.",
      },
      {
        question: "Can I just come in for a chat first?",
        answer:
          "You can book a consultation to discuss your concerns and options before committing to treatment. Consultation fees are listed on the pricing page.",
      },
    ],
  },
  {
    slug: "referrals",
    title: "Referrals and specialist care",
    faqs: [
      {
        question: "Do you accept referrals from other dentists?",
        answer:
          "Yes. The practice accepts referrals from other dentists, particularly for implant, periodontal and oral surgery treatment.",
      },
      {
        question: "Do I need a referral to be seen?",
        answer:
          "No. Patients can book directly, including for implant and surgical consultations.",
      },
      {
        question: "Can I get a referral letter or hospital report?",
        answer:
          "Yes. A referral letter with consultation or X-ray is €100, as is a hospital report.",
      },
    ],
  },
  {
    // The practice's own FAQ topics from ldic.ie/faq (read 2026-12-03), reworded as
    // questions. Every point in each answer is one the practice makes there.
    slug: "dental-advice",
    title: "Dental advice",
    faqs: [
      {
        question: "How often should I visit the dentist?",
        answer:
          "For most people, one check-up a year is enough. Some need to be seen every six months, or even every three, especially after significant dental work or where there are gum health issues. At a check-up the dentist looks for tooth decay, gum disease and other oral health concerns, and finding a problem early means simpler, less costly treatment.",
      },
      {
        question: "My gums bleed when I brush. Should I be worried?",
        answer:
          "Bleeding when you brush or floss can be an early sign of gum disease, even if nothing hurts. Left untreated it can lead to gum recession and tooth loss, and can affect your overall health. If you notice swelling, redness or bleeding, book an appointment promptly.",
      },
      {
        question: "How do I know if I grind my teeth?",
        answer:
          "Many people do not realise they grind their teeth, and the dentist is often the first to notice. Signs include wear patterns on the teeth, bite marks on the cheeks or tongue, tender facial muscles, clicking or discomfort in the jaw joint, and broken or worn fillings. Relaxation techniques and warm compresses can help, and for ongoing grinding the practice can make a custom nightguard to protect your teeth while you sleep.",
      },
      {
        question: "Do I need a custom mouthguard for sport?",
        answer:
          "A custom sportsguard is essential for anyone who plays contact sports. It protects the teeth, cheeks and lips from injury and may even reduce the risk of concussion. Because it is made to fit your own mouth it is comfortable and lets you breathe and speak easily, which makes it much better than an off-the-shelf guard.",
      },
      {
        question: "What are my options for replacing a missing tooth?",
        answer:
          "A gap can let neighbouring teeth shift, change your bite, affect speech and lead to bone loss. There are three main options. Dentures are affordable but can cause gum or bone recession over time. Bridges are a fixed, budget-friendly option but need excellent oral hygiene. Implants are the most natural and long-lasting solution, and they preserve bone health.",
      },
      {
        question: "Do wisdom teeth always need to be removed?",
        answer:
          "No. Removal may be recommended if a wisdom tooth is decayed or hard to clean, causes repeated infections, or is poorly positioned and unlikely to come through properly. The practice assesses each case and helps you decide on the best approach.",
      },
      {
        question: "What oral surgery do you carry out?",
        answer:
          "The practice provides a wide range of oral surgery, including wisdom teeth removal, complex extractions, bone grafting, implant placement, and soft tissue treatments and biopsies.",
      },
      {
        question: "Should I choose composite bonding or porcelain veneers?",
        answer:
          "Composite bonding is quick, affordable and minimally invasive, and suits small chips, gaps or imperfections. It needs maintenance and replacing every 7 to 10 years. Porcelain veneers and crowns are long-lasting, natural-looking and ideal for major cosmetic changes, but cost more. The right choice depends on your needs, your budget and how much maintenance you are willing to commit to.",
      },
      {
        question: "How white can veneers be?",
        answer:
          "The practice can provide ultra-white porcelain veneers in shades such as BL1, the brightest available. A dazzling white can look stunning, but the dentist will work with you to choose a shade that suits your features and looks naturally beautiful.",
      },
      {
        question: "Is shop-bought whitening as good as professional whitening?",
        answer:
          "Over-the-counter whitening in Ireland is limited by law to very low peroxide levels, so many products rely on abrasive agents instead, which can damage enamel and cause sensitivity. Professional whitening at the practice uses stronger, more effective ingredients under a dentist's supervision, with rehydrating formulas for healthy teeth.",
      },
      {
        question: "Is it worth going abroad for dental treatment?",
        answer:
          "Treatment overseas can look cheaper, but the risks include rushed treatment, complications, and expensive corrective work once you are home. Treatment at the practice comes with local follow-up and warranties, and flexible payment options to make care affordable without leaving the country.",
      },
    ],
  },
];

export const allFaqs: Faq[] = faqGroups.flatMap((group) => group.faqs);
