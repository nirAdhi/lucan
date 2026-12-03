/**
 * Blog (PRD s28).
 *
 * Posts carry their own status and SEO fields; only `published` posts appear in the index
 * or the sitemap. The seed post below describes practice process only - what happens at an
 * appointment, what things cost - and makes no clinical claims (PRD s30). It still needs
 * practice sign-off before launch; set `status` to "draft" to pull it from the site.
 *
 * Phase 2 moves this into `blog_posts` / `blog_categories` with the draft -> review ->
 * published -> scheduled -> archived workflow from PRD s28.
 */

export type PostStatus = "draft" | "review" | "published" | "archived";

export type Post = {
  slug: string;
  title: string;
  status: PostStatus;
  /** ISO date. Used for Article schema and ordering. */
  publishedAt: string;
  updatedAt?: string;
  /** Display name. For a clinician-written piece, set `authorSlug` too. */
  author: string;
  /**
   * Team member slug (content/team.ts) when a named clinician wrote the piece. Drives the
   * author box on the post and the Person in the Article schema - Google weighs who wrote
   * health advice, and an anonymous practice byline is worth far less than a named dentist
   * with a profile page the markup can point at.
   */
  authorSlug?: string;
  /** Short "about the author" paragraph(s), shown under the article. */
  authorBio?: readonly string[];
  category: string;
  excerpt: string;
  /** Simple paragraph/heading blocks - replaced by rich text from the CMS in Phase 2. */
  body: ({ type: "h2"; text: string } | { type: "p"; text: string } | { type: "ul"; items: string[] })[];
  seo: { title: string; description: string };
  /** Internal links to keep the content connected (PRD s27). */
  relatedTreatments: string[];
};

/** Supplied by the practice with the clinical articles below. Matches the team record. */
const AKSIUCHYTS = {
  author: "Dr Siarhei Aksiuchyts",
  authorSlug: "dr-siarhei-aksiuchyts",
  authorBio: [
    "Dr Siarhei Aksiuchyts is a dentist with a clinical focus on oral surgery and dental implantology at Lucan Dental & Implantology Centre in Lucan, Co. Dublin.",
    "His clinical interests include dental implant treatment, wisdom tooth surgery, bone grafting and the surgical management of complex dental cases.",
    "He believes in evidence-based dentistry, clear communication and helping patients make informed decisions about their oral health and long-term treatment options.",
  ],
} as const;

export const posts: Post[] = [
  {
    slug: "what-to-expect-at-your-first-appointment",
    title: "What to expect at your first appointment in Lucan",
    status: "published",
    publishedAt: "2026-08-25",
    author: "Lucan Dental & Implantology Centre",
    category: "New patients",
    excerpt:
      "A walk through a first visit at the practice: how long it takes, what the examination covers, what it costs and what you leave with.",
    seo: {
      title: "What to Expect at Your First Dental Appointment in Lucan | LDIC",
      description:
        "What happens at a first appointment at Lucan Dental & Implantology Centre: the examination, X-rays, your written treatment plan, and what a check-up costs.",
    },
    body: [
      {
        type: "p",
        text: "If you have not been to a dentist for a while, the hardest part is usually making the appointment. Here is what actually happens when you come in for the first time, so there are no surprises.",
      },
      { type: "h2", text: "Before you arrive" },
      {
        type: "p",
        text: "You can request an appointment online at any hour, or phone the practice on (01) 628 1500 during opening hours, Monday to Friday, 9am to 5:30pm. If you are anxious about dental treatment, say so when you book - it is useful to know in advance so enough time is set aside.",
      },
      { type: "h2", text: "The examination" },
      {
        type: "p",
        text: "Your dentist takes time to listen to your concerns first, then examines your teeth, gums and bite. X-rays are taken where they are needed to see what an examination alone cannot: a small X-ray is €40, an OPG €60 and a CT scan €120.",
      },
      { type: "h2", text: "Your written plan" },
      {
        type: "p",
        text: "You leave with your options explained and a clear, written treatment plan. Nothing is started without you knowing what it involves and what it costs.",
      },
      { type: "h2", text: "What it costs" },
      {
        type: "ul",
        items: [
          "General dentist exam (existing patients): €60",
          "General dentist exam and teeth cleaning: €110",
          "General dentist exam under PRSI: free once per year, subject to eligibility",
          "Examination, diagnosis, treatment plan and prescription: €120",
          "Children's exam: €50, or €80 with an X-ray and prescription",
        ],
      },
      {
        type: "p",
        text: "The full price list is published, so you can see the cost of anything that might be recommended before you come in.",
      },
      { type: "h2", text: "If you are in pain now" },
      {
        type: "p",
        text: "Do not wait for a routine appointment. An emergency appointment is €100 - phone the practice so the problem can be triaged and you can be offered the soonest suitable time.",
      },
      { type: "h2", text: "A note on rescheduling" },
      {
        type: "p",
        text: "If something comes up, the practice asks for at least 24 hours' notice to move an appointment, so the time can be offered to someone else.",
      },
    ],
    relatedTreatments: ["emergency-dentistry", "teeth-whitening", "dental-implants"],
  },

  {
    slug: "wisdom-tooth-removal-lucan-when-is-surgery-necessary",
    title: "Wisdom tooth removal in Lucan: when is surgery necessary?",
    status: "published",
    publishedAt: "2026-10-17",
    ...AKSIUCHYTS,
    category: "Oral surgery",
    excerpt:
      "Not every wisdom tooth needs to come out. What causes the pain, when removal is genuinely indicated, what the assessment involves and what recovery looks like.",
    seo: {
      title: "Wisdom Tooth Removal in Lucan | When Is Surgery Necessary? | LDIC",
      description:
        "Wisdom tooth pain in Lucan? Extraction is not always necessary. How wisdom teeth are assessed, when removal is indicated, what surgery involves and how recovery works.",
    },
    body: [
      {
        type: "p",
        text: "Wisdom teeth are the last permanent teeth to develop, usually appearing in the late teenage years or early adulthood. For some people, they emerge without causing any problems. For others, limited space, an unfavourable position or partial eruption can lead to pain, inflammation and repeated infection.",
      },
      {
        type: "p",
        text: "If you are experiencing wisdom tooth pain in Lucan, it is important to understand that extraction is not always necessary. The right decision depends on the position of the tooth, the condition of the surrounding tissues and the findings of a dental examination.",
      },
      {
        type: "p",
        text: "At Lucan Dental & Implantology Centre, patients can receive an assessment to help determine whether monitoring, treatment or surgical removal is appropriate.",
      },

      { type: "h2", text: "Why do wisdom teeth cause problems?" },
      {
        type: "p",
        text: "Wisdom teeth develop at the back of the mouth, where there may not be enough room for them to erupt normally. Several problems can occur.",
      },
      {
        type: "p",
        text: "Partially erupted wisdom teeth. When only part of a tooth emerges through the gum, a flap of tissue may remain over it. Food and bacteria can accumulate beneath this flap, causing inflammation known as pericoronitis.",
      },
      {
        type: "p",
        text: "Impacted wisdom teeth. A tooth may remain trapped beneath the gum or within the jawbone, sometimes at an angle against the neighbouring molar.",
      },
      {
        type: "p",
        text: "Tooth decay. Wisdom teeth can be difficult to clean properly, increasing the risk of decay in the wisdom tooth itself or the adjacent tooth.",
      },
      {
        type: "p",
        text: "Gum disease and damage to neighbouring teeth. The position of a wisdom tooth may make it difficult to maintain healthy gums or clean the area effectively.",
      },
      {
        type: "p",
        text: "Not every impacted wisdom tooth causes disease. Some can be monitored safely, provided there are no signs of pathology and appropriate follow-up is possible.",
      },

      { type: "h2", text: "When should a wisdom tooth be removed?" },
      {
        type: "p",
        text: "A dentist may recommend removal when there is a clear clinical reason, such as:",
      },
      {
        type: "ul",
        items: [
          "Repeated episodes of pericoronitis.",
          "Significant tooth decay that cannot be predictably restored.",
          "An abscess or other infection associated with the tooth.",
          "Damage to the neighbouring second molar.",
          "A cyst or other pathology associated with the tooth.",
          "Other specific clinical circumstances in which removal is considered beneficial.",
        ],
      },
      {
        type: "p",
        text: "A wisdom tooth that is healthy and not causing problems does not automatically need to be extracted. The decision should be based on an individual examination and appropriate imaging, balancing the potential benefits of surgery against its risks.",
      },

      { type: "h2", text: "What happens during a wisdom tooth assessment?" },
      {
        type: "p",
        text: "The first step is a clinical examination. Your dentist will ask about your symptoms, including how long the pain has been present, whether it has occurred before and whether you have experienced swelling, difficulty opening your mouth or other symptoms.",
      },
      {
        type: "p",
        text: "The examination helps assess the gum tissue, the position of the tooth and the condition of the neighbouring teeth. Dental X-rays may be required to evaluate the tooth's position and surrounding anatomy. In more complex cases, additional imaging may be considered if it is likely to change treatment planning.",
      },
      {
        type: "p",
        text: "Following the assessment, your dentist will explain whether monitoring, local treatment or extraction is the most appropriate option.",
      },

      { type: "h2", text: "Simple extraction or surgical wisdom tooth removal?" },
      {
        type: "p",
        text: "The approach depends mainly on how the tooth has erupted and its position. A fully erupted wisdom tooth that is accessible may sometimes be removed using a straightforward extraction technique.",
      },
      {
        type: "p",
        text: "If the tooth is impacted, partially covered by bone or positioned at an unfavourable angle, a surgical extraction may be necessary. This can involve making a small incision in the gum and, where required, removing a limited amount of bone or dividing the tooth into sections to facilitate removal. The procedure is planned according to the individual anatomy and clinical findings.",
      },
      {
        type: "p",
        text: "Wisdom tooth surgery is commonly performed under local anaesthesia. Sedation may be an option for selected patients, depending on their needs, medical history and the facilities available. Your dentist will discuss the planned procedure, pain-management options, potential complications and aftercare before proceeding.",
      },

      { type: "h2", text: "Is wisdom tooth removal painful?" },
      {
        type: "p",
        text: "Local anaesthesia is used to numb the area during extraction, so you should not experience sharp pain during the procedure. You may still feel pressure or movement.",
      },
      {
        type: "p",
        text: "Afterwards, some pain, swelling, bruising and temporary difficulty opening the mouth are common. The degree of discomfort depends on the complexity of the extraction and individual healing. Your dental team will provide instructions on managing discomfort, keeping the area clean and choosing suitable foods during recovery.",
      },
      {
        type: "p",
        text: "If pain becomes significantly worse after initially improving, or you develop fever, increasing swelling, difficulty swallowing or difficulty breathing, seek prompt medical or dental assessment. Difficulty breathing or swallowing with significant swelling requires emergency care.",
      },

      { type: "h2", text: "How long does recovery take?" },
      {
        type: "p",
        text: "Recovery varies according to the complexity of the extraction and the patient's health. Swelling and discomfort are often most noticeable during the first few days and generally improve gradually. Some patients return to their usual activities relatively quickly, while surgical extractions may require more recovery time.",
      },
      {
        type: "p",
        text: "During the initial healing period, it is generally advisable to:",
      },
      {
        type: "ul",
        items: [
          "Follow the specific aftercare instructions provided by your dentist.",
          "Choose soft foods and avoid chewing directly over the surgical site.",
          "Avoid smoking, which can interfere with healing.",
          "Keep the mouth clean while avoiding direct trauma to the extraction site.",
          "Avoid vigorous rinsing during the first 24 hours; follow your dentist's advice about when to begin gentle rinsing.",
          "Take prescribed or recommended medication only as directed.",
        ],
      },
      {
        type: "p",
        text: "One possible complication is dry socket, in which the blood clot at the extraction site is lost or breaks down prematurely. This can cause increasing pain and may require additional dental treatment. Your dentist will explain the warning signs and when to return for review.",
      },

      { type: "h2", text: "What are the risks of wisdom tooth surgery?" },
      {
        type: "p",
        text: "As with any surgical procedure, wisdom tooth removal has potential risks. These may include bleeding, infection, dry socket, delayed healing and temporary or, less commonly, persistent nerve-related symptoms.",
      },
      {
        type: "p",
        text: "Lower wisdom teeth can sometimes lie close to the nerves responsible for sensation in the lower lip, chin or tongue. Imaging and careful assessment help the clinician evaluate this relationship and discuss the appropriate approach. The risk profile differs between patients, which is why an individual assessment is important before surgery.",
      },

      { type: "h2", text: "Wisdom tooth removal in Lucan: where to start" },
      {
        type: "p",
        text: "You do not need to wait until wisdom tooth pain becomes severe before seeking advice. If you have recurring discomfort at the back of your mouth, swollen gums around a wisdom tooth or difficulty keeping the area clean, a dental assessment can help identify the cause and establish an appropriate plan.",
      },
      {
        type: "p",
        text: "Lucan Dental & Implantology Centre provides wisdom tooth assessments and oral surgery services in Lucan, Co. Dublin. Contact our team to arrange an appointment and discuss whether wisdom tooth removal is appropriate for you.",
      },
      {
        type: "p",
        text: "Treatment recommendations depend on clinical examination and diagnostic findings. No extraction is recommended solely because a wisdom tooth is present.",
      },
    ],
    relatedTreatments: ["wisdom-teeth-removal", "emergency-dentistry", "dental-implants"],
  },

  {
    slug: "why-replace-a-missing-tooth",
    title: "Why should you replace a missing tooth?",
    status: "published",
    publishedAt: "2026-10-17",
    ...AKSIUCHYTS,
    category: "Implants",
    excerpt:
      "What happens to bone, gum and bite after a tooth is removed, why waiting can make implant treatment more complex, and when replacement is and is not necessary.",
    seo: {
      title: "Why Replace a Missing Tooth? Bone Loss, Gum Recession & Bite | LDIC",
      description:
        "What happens to the jawbone and gums after a tooth is lost, how it affects a future dental implant, and when ridge preservation may be worth considering. Lucan, Co. Dublin.",
    },
    body: [
      {
        type: "p",
        text: "Losing a tooth is not just a cosmetic concern. Even when the gap is not visible, the loss of a tooth can affect the jawbone, surrounding teeth, gum tissue and the way your upper and lower teeth meet.",
      },
      {
        type: "p",
        text: "One of the most important considerations after a tooth extraction is what happens to the bone and soft tissue that previously supported the tooth. These changes may influence whether a future dental implant can be placed easily or whether additional procedures will be required.",
      },
      {
        type: "p",
        text: "At Lucan Dental & Implantology Centre, we believe that patients should understand their options before deciding whether to replace a missing tooth, when to do so and how to protect the long-term health of their mouth.",
      },

      { type: "h2", text: "What happens to the jawbone after a tooth is removed?" },
      {
        type: "p",
        text: "Natural teeth are supported by the alveolar bone, the part of the jawbone that surrounds their roots. When a tooth is removed, this bone no longer receives the same functional stimulation from the tooth and begins to remodel. This is a normal biological process, but it can lead to a reduction in the height and width of the bone ridge.",
      },
      {
        type: "p",
        text: "The changes are often most pronounced during the first few months after extraction, although remodelling may continue over time. Research has demonstrated that, following extraction without ridge-preservation treatment, the average reduction in bone width may be approximately 3.8 mm, with a reduction in vertical bone height also occurring. Individual changes vary considerably according to the tooth, the original bone anatomy, the reason for extraction and other patient-specific factors.",
      },
      {
        type: "p",
        text: "For some patients, these changes are relatively limited. For others, particularly where the bone walls are thin or already damaged, the loss of volume can be substantial.",
      },
      {
        type: "p",
        text: "Why does this matter? A dental implant needs an appropriate volume and quality of bone for placement in a position that will support a functional, maintainable and aesthetically acceptable restoration. When significant bone loss has occurred, implant placement may become more complex. Additional bone grafting or other surgical procedures may be necessary to create a suitable foundation. In some cases, the available anatomy or the patient's medical circumstances may limit the treatment options that can be offered.",
      },

      { type: "h2", text: "Bone loss and gum recession: why both matter" },
      {
        type: "p",
        text: "Bone and gum tissue are closely related. The gum contours around a tooth are supported in part by the underlying bone, so changes in the bone ridge can also affect the shape and position of the surrounding soft tissues. After extraction, the gum ridge may become narrower or flatter. In certain situations, soft-tissue recession or loss of volume can become noticeable, particularly in the front of the mouth, where appearance is important.",
      },
      {
        type: "p",
        text: "The potential consequences include:",
      },
      {
        type: "ul",
        items: [
          "A visible depression in the gum where the tooth used to be.",
          "Reduced soft-tissue volume at the future implant site.",
          "Less favourable contours around a replacement tooth.",
          "Increased difficulty achieving a natural-looking gum profile.",
          "A greater need for bone or soft-tissue augmentation before or during implant treatment.",
        ],
      },
      {
        type: "p",
        text: "These changes are particularly relevant when replacing a front tooth, because the final result depends not only on the implant and crown but also on the surrounding gum architecture. It is important to understand that gum recession does not occur in every patient, and not every extraction leads to a significant defect. However, assessing the condition of the bone and soft tissues early can help identify patients at increased risk.",
      },

      { type: "h2", text: "Why waiting too long can make implant treatment more complex" },
      {
        type: "p",
        text: "A dental implant is designed to replace the function of a missing tooth root and support a replacement crown, bridge or denture. For successful treatment, the implant must be positioned appropriately within the available bone.",
      },
      {
        type: "p",
        text: "When a tooth is extracted and the site heals without any preservation procedure, the bone ridge may become progressively narrower and, in some cases, shorter. If a patient decides to replace the tooth much later, the implantologist may find that there is insufficient bone for straightforward implant placement in the ideal restorative position.",
      },
      {
        type: "p",
        text: "Depending on the location and severity of the defect, additional treatment may be required, such as:",
      },
      {
        type: "ul",
        items: [
          "Guided bone regeneration.",
          "Bone grafting to increase ridge width or height.",
          "Soft-tissue augmentation in selected cases.",
          "A sinus lift for certain missing upper posterior teeth.",
          "More complex treatment planning to account for nearby anatomical structures.",
        ],
      },
      {
        type: "p",
        text: "These procedures can be effective when appropriately indicated, but they may increase the complexity, cost and overall duration of treatment. This is why an assessment soon after extraction can be valuable, even if the patient is not ready to proceed with an implant immediately. The aim is not to rush into implant surgery. It is to preserve future treatment options wherever possible.",
      },

      { type: "h2", text: "What is ridge preservation, and why might it be recommended?" },
      {
        type: "p",
        text: "Ridge preservation is a procedure performed at the time of tooth extraction to help minimise the reduction in bone volume during healing. Depending on the clinical situation, it may involve placing a suitable bone-grafting material into the extraction socket, sometimes in combination with a membrane or another method of protecting the site. The purpose is to help maintain a more favourable bone contour for future treatment.",
      },
      {
        type: "p",
        text: "Ridge preservation does not completely prevent natural bone remodelling, nor does it guarantee that an implant can be placed without further grafting. However, evidence indicates that appropriate preservation procedures can reduce the dimensional changes that occur compared with extraction alone.",
      },
      {
        type: "p",
        text: "It may be particularly worth considering when:",
      },
      {
        type: "ul",
        items: [
          "An implant is planned but cannot be placed immediately.",
          "The outer bone wall is thin or damaged.",
          "The tooth is located in an aesthetically important area.",
          "Significant bone loss could compromise future implant positioning.",
          "Treatment must be postponed for personal, medical or financial reasons.",
        ],
      },
      {
        type: "p",
        text: "Not every extraction requires a bone graft. The decision depends on the anatomy, the reason for extraction, the patient's health and the anticipated restorative plan. Discussing these options before or at the time of extraction can be more useful than waiting until the site has already undergone substantial remodelling.",
      },

      { type: "h2", text: "What happens to the opposing tooth?" },
      {
        type: "p",
        text: "Another important consequence of tooth loss concerns the opposing tooth - the tooth in the opposite jaw that previously made contact with the missing tooth during biting. When this contact is lost, the opposing tooth may gradually move out of its original position. In many cases, it can over-erupt, also known as supraeruption, into the space left by the missing tooth.",
      },
      {
        type: "p",
        text: "For example, if a lower molar is removed and not replaced, the opposing upper molar may gradually extend further downwards into the available space. The degree of movement varies. Some patients experience little change, while others develop clinically significant over-eruption.",
      },
      {
        type: "p",
        text: "Potential consequences include:",
      },
      {
        type: "ul",
        items: [
          "Reduced space available for a future implant crown.",
          "Changes in the contact between the upper and lower teeth.",
          "Increased difficulty restoring the missing tooth to the correct height.",
          "Altered chewing contacts and uneven distribution of biting forces.",
          "Greater complexity in future restorative treatment.",
        ],
      },
      {
        type: "p",
        text: "If substantial over-eruption occurs, restoring the missing tooth may require additional treatment to manage the opposing tooth or regain adequate restorative space. This is another reason why a missing tooth should not be assessed in isolation. The entire bite and the position of the opposing teeth should be considered when planning treatment.",
      },

      { type: "h2", text: "How can a missing tooth affect the bite?" },
      {
        type: "p",
        text: "Occlusion refers to the way the upper and lower teeth contact each other when the mouth closes and during jaw movements. When a tooth is lost, the original pattern of contact can change. The effects depend on the tooth involved, the number of missing teeth, the condition of the remaining dentition and the patient's existing bite.",
      },
      {
        type: "p",
        text: "Neighbouring teeth may tilt or drift towards the space. The opposing tooth may over-erupt. Contact points may change, and food may become trapped more easily between teeth. These changes can contribute to:",
      },
      {
        type: "ul",
        items: [
          "Altered chewing efficiency.",
          "Unwanted contacts during biting.",
          "Food impaction and difficulty cleaning certain areas.",
          "Increased loading on selected teeth or restorations.",
          "Changes in the distribution of chewing forces.",
          "Greater complexity when planning future restorative treatment.",
        ],
      },
      {
        type: "p",
        text: "It is important not to assume that every missing tooth causes a clinically significant bite problem. Many patients adapt well, and the consequences of leaving a gap differ from one person to another. However, where tooth movement, loss of contact or changes in occlusion are likely to compromise oral function or future treatment, replacing the missing tooth may be an important part of the overall plan.",
      },

      { type: "h2", text: "Can a dental implant prevent these problems?" },
      {
        type: "p",
        text: "A dental implant can restore a missing tooth and re-establish a functional contact with the opposing dentition when the restoration is properly planned. Unlike a conventional tooth-supported bridge, a single implant can replace the missing tooth without requiring the adjacent natural teeth to serve as supports.",
      },
      {
        type: "p",
        text: "Implants also transfer functional forces to the surrounding bone. Nevertheless, they do not completely prevent bone remodelling, and they cannot reverse every change that occurred after extraction. Successful treatment requires careful assessment of bone volume, gum health, bite forces, implant position and the design of the final restoration.",
      },
      {
        type: "p",
        text: "A replacement tooth must be planned not only to fill the gap but also to fit the patient's bite and remain accessible for effective cleaning. After treatment, regular maintenance is essential. Plaque accumulation and inflammation around implants can lead to peri-implant disease, while excessive or poorly distributed forces may create additional complications. A dental implant is therefore part of a long-term treatment plan, not a substitute for ongoing oral care.",
      },

      { type: "h2", text: "Should every extracted tooth be replaced with an implant?" },
      {
        type: "p",
        text: "No. A dental implant is an excellent option for many patients, but it is not the only possible solution, and every missing tooth does not necessarily require replacement. Depending on the circumstances, alternatives may include a conventional bridge, a removable partial denture or, in selected cases, monitoring without replacement.",
      },
      {
        type: "p",
        text: "The decision should consider the position of the missing tooth, the condition of the adjacent and opposing teeth, the patient's bite, oral hygiene, medical history, preferences and budget. Some teeth are more important to replace than others in terms of function, stability and future treatment planning.",
      },
      {
        type: "p",
        text: "For example, replacing a missing posterior tooth may help maintain chewing contacts and prevent unwanted movement of the opposing tooth. In other situations, a well-planned decision not to replace a tooth may be reasonable. The objective is to select the treatment that provides the best balance of function, biological health, long-term maintainability and patient preference.",
      },

      { type: "h2", text: "When should you see an implant dentist after an extraction?" },
      {
        type: "p",
        text: "If you know that you will eventually want to replace a tooth, it is worth discussing your options before the extraction or as soon as possible afterwards. An early consultation allows the clinician to assess the extraction site, identify factors that may contribute to bone or soft-tissue loss, and consider whether ridge preservation is appropriate.",
      },
      {
        type: "p",
        text: "Depending on the circumstances, an implant may be placed immediately at the time of extraction, after a period of soft-tissue healing, after partial bone healing or once the site has fully healed. There is no single timing protocol suitable for every patient. Infection, bone defects, the condition of the gum tissue, the position of nearby anatomical structures and the ability to achieve adequate implant stability all influence the decision.",
      },
      {
        type: "p",
        text: "If the tooth has already been missing for months or years, it is not necessarily too late for implant treatment. Many patients can still be treated successfully, although some may require additional procedures. A clinical examination and appropriate diagnostic imaging are needed to determine what is possible in an individual case.",
      },

      { type: "h2", text: "Protect your future treatment options" },
      {
        type: "p",
        text: "A missing tooth can affect more than your smile. Changes in bone volume, gum contours, tooth position and occlusion may develop over time, potentially making future treatment more complex. Planning ahead can help identify opportunities to preserve bone, maintain soft-tissue contours and restore the missing tooth in a position that supports comfortable function.",
      },
      {
        type: "p",
        text: "At Lucan Dental & Implantology Centre, we provide dental implant and oral surgery assessments to help patients understand their options following tooth extraction. If you have recently lost a tooth, are planning an extraction or have had a gap for some time, contact our team to arrange a dental implant consultation in Lucan.",
      },
      {
        type: "p",
        text: "Dental implant treatment is not suitable for everyone. Recommendations depend on clinical examination, diagnostic findings, medical history and individual treatment goals. Bone grafting and ridge-preservation procedures can reduce, but do not eliminate, post-extraction changes.",
      },
    ],
    relatedTreatments: ["dental-implants", "dentures", "dental-crowns"],
  },

  /**
   * Published WITHOUT two claims the supplied copy carried, deliberately.
   *
   * The draft arrived with citation markers (`<Cite refs={...}/>`) from whatever tool
   * wrote it, attached to two specific third-party claims that could not be verified:
   *
   *  1. An Irish Times report, May 2025, quoting Dr Rory Boyd on overtreatment abroad.
   *     Dr Boyd is real - President of the Irish Dental Association since April 2024 - but
   *     the article could not be found.
   *  2. "Corrective treatment following dental work abroad could cost up to €40,000",
   *     attributed to the Irish Dental Association via the same report.
   *
   * Both name a real person and a real newspaper. Publishing them unverified is a
   * defamation and advertising-standards risk, so they were cut; the practice agreed. The
   * piece stands without them. If the source turns up, add them back with a link to it.
   */
  {
    slug: "dental-tourism-is-cheap-treatment-abroad-worth-the-risk",
    title: "Dental tourism: is cheap dental treatment abroad really worth the risk?",
    status: "published",
    publishedAt: "2026-10-17",
    ...AKSIUCHYTS,
    category: "Patient advice",
    excerpt:
      "Why the lowest initial price can lead to a much higher long-term cost - and the questions worth asking before you commit to extensive treatment overseas.",
    seo: {
      title: "Dental Tourism: Is Cheap Treatment Abroad Worth the Risk? | LDIC",
      description:
        "What to consider before travelling abroad for implants, crowns or veneers: overtreatment, enamel loss, bite problems, follow-up care and the real long-term cost.",
    },
    body: [
      {
        type: "p",
        text: "Dental tourism has become increasingly popular among people seeking dental implants, crowns, veneers and full-smile makeovers. Turkey, in particular, attracts patients with advertised packages that may combine dental treatment, accommodation and travel at prices that appear significantly lower than those available in Ireland.",
      },
      {
        type: "p",
        text: "It is easy to understand the appeal. Dental treatment can be expensive, and the promise of a new smile within a few days is attractive. However, dentistry is not simply a cosmetic purchase. It is healthcare involving living tissues, natural teeth, gums, bone and a bite that must function properly for years.",
      },
      {
        type: "p",
        text: "The most important question is not how much treatment costs today, but whether it is necessary, appropriately planned and likely to remain healthy and functional in the long term.",
      },
      {
        type: "p",
        text: "There are highly qualified dentists and reputable clinics in Turkey, just as there are in Ireland. The concern is not the country itself. It is the risk of choosing treatment based primarily on price, advertising and speed without fully understanding the clinical decisions, potential complications and long-term responsibilities involved.",
      },

      { type: "h2", text: "Treatment you may never have needed" },
      {
        type: "p",
        text: "One of the most important concerns raised by the Irish Dental Association is overtreatment - performing more dental treatment than is clinically necessary.",
      },
      {
        type: "p",
        text: "A patient may visit a dentist because of a small cosmetic concern, a discoloured tooth or a desire for a brighter smile. Depending on the condition of the teeth, treatment might involve whitening, orthodontics, a small number of restorations or carefully selected veneers. Yet a more aggressive plan may involve preparing many natural teeth for full crowns.",
      },
      {
        type: "p",
        text: "The result can look impressive immediately after treatment. But the long-term consequences depend on what has been done to the teeth underneath. Before agreeing to extensive treatment, ask yourself:",
      },
      {
        type: "ul",
        items: [
          "Does every proposed tooth genuinely need treatment?",
          "Have less invasive alternatives been explained?",
          "Have I received a written, tooth-by-tooth treatment plan?",
          "Do I understand what will happen if I decide not to proceed with some of the proposed work?",
        ],
      },
      {
        type: "p",
        text: "A second opinion before irreversible treatment can help you make a better-informed decision.",
      },

      { type: "h2", text: "Healthy teeth can be damaged permanently" },
      {
        type: "p",
        text: "Natural tooth enamel is a valuable biological tissue. Once a substantial amount has been removed, the body cannot regenerate it.",
      },
      {
        type: "p",
        text: "Veneers and crowns are different treatments. A veneer generally covers the front surface of a tooth and may require limited preparation, depending on the case. A full crown covers much more of the tooth and usually requires more extensive preparation. When healthy teeth are aggressively reduced to accommodate full crowns for primarily cosmetic reasons, the consequences may extend far beyond the appearance of the smile.",
      },
      {
        type: "p",
        text: "Potential complications include tooth sensitivity, where removing enamel exposes underlying dentine; damage to the dental pulp, where extensive preparation irritates the nerve and blood supply inside the tooth and some teeth subsequently require root canal treatment; future fractures, where a tooth that has lost substantial natural structure becomes more vulnerable; repeated restorative treatment, as crowns need repair or replacement over time; and, in severely compromised teeth, possible tooth loss.",
      },
      {
        type: "p",
        text: "These outcomes are not inevitable. Properly indicated and carefully executed crowns can provide valuable long-term treatment. The concern is unnecessary or excessive preparation. A natural tooth that could have been preserved with conservative treatment cannot simply be restored to its original state after extensive reduction.",
      },

      { type: "h2", text: "A beautiful smile does not guarantee a healthy bite" },
      {
        type: "p",
        text: "A smile makeover should not be judged by photographs alone. Your teeth must work together during chewing, swallowing and normal jaw movements. The way the upper and lower teeth contact each other is known as occlusion. When multiple crowns or veneers are placed, their shape, height, position and contact points must be carefully planned.",
      },
      {
        type: "p",
        text: "If the bite is not properly managed, a patient may experience:",
      },
      {
        type: "ul",
        items: [
          "Difficulty bringing the teeth together comfortably.",
          "Unwanted contacts when biting or moving the jaw.",
          "Excessive loading on certain teeth or restorations.",
          "Chipping, loosening or fracture of restorations.",
          "Chewing discomfort or persistent sensitivity.",
          "Difficulty adapting to the new bite.",
        ],
      },
      {
        type: "p",
        text: "Complex restorative treatment requires more than selecting a tooth colour and shape. It requires an understanding of the patient's existing bite, jaw movements, tooth position, periodontal health and the forces acting on the restorations.",
      },

      { type: "h2", text: "Gum disease and poorly designed crowns" },
      {
        type: "p",
        text: "The health of the gums is essential to the long-term success of both natural teeth and restorations. Crowns must be designed and fitted so that their margins, contours and contact points allow effective cleaning. If restorations are poorly fitted or excessively bulky, they may make plaque removal more difficult.",
      },
      {
        type: "p",
        text: "The risks are especially concerning when several crowns are joined together and the spaces between teeth cannot be cleaned effectively with ordinary floss. Depending on the design and the patient's oral hygiene, this may contribute to plaque accumulation, gum inflammation, bleeding and periodontal deterioration.",
      },
      {
        type: "p",
        text: "Patients may initially focus on the colour and shape of their new teeth without noticing the early signs of inflammation. Over time, gum disease can lead to recession, loss of supporting bone and, in advanced cases, tooth loss. Importantly, even technically excellent crowns require maintenance.",
      },

      { type: "h2", text: "Implants are not a shortcut to a permanent smile" },
      {
        type: "p",
        text: "Dental implants can be an excellent option for replacing missing teeth, but implant treatment is a surgical procedure, not a guaranteed cosmetic solution. Successful treatment depends on several factors, including bone volume, gum health, implant position, surgical technique, the final restoration, bite forces and the patient's general health.",
      },
      {
        type: "p",
        text: "Potential complications include:",
      },
      {
        type: "ul",
        items: [
          "Failure of the implant to integrate with the surrounding bone.",
          "Infection or inflammation around the implant.",
          "Peri-implant bone loss.",
          "Problems with the implant crown, bridge or connecting components.",
          "Damage to nearby anatomical structures.",
          "The need for additional surgery or replacement treatment.",
        ],
      },
      {
        type: "p",
        text: "A patient travelling abroad for implants should understand exactly which implant system is being used, what restorative components have been fitted, what treatment has been completed and what follow-up is required. They should also obtain copies of relevant X-rays, implant records, component details and the surgical and restorative reports. Without this information, a dentist who subsequently provides care may need additional investigations before deciding how best to manage a problem.",
      },

      { type: "h2", text: "Why follow-up care matters more than many patients realise" },
      {
        type: "p",
        text: "Dental treatment does not end when the final crown is fitted or the patient leaves the clinic. Healing, adaptation and maintenance are important parts of treatment, particularly following surgery or extensive restorative work.",
      },
      {
        type: "p",
        text: "A patient may return to Ireland and develop pain, swelling, sensitivity, bleeding, a loose crown or difficulty biting. Some problems become apparent only after a period of normal function. The original dentist may be thousands of kilometres away. This creates practical difficulties:",
      },
      {
        type: "ul",
        items: [
          "Travelling back may be expensive and time-consuming.",
          "A short return visit may not allow enough time for complex corrective treatment.",
          "Further accommodation and flights may be required.",
          "A local dentist must assess the problem without necessarily having the full clinical record.",
          "Responsibility for additional treatment, refunds or corrective work may be difficult to establish across jurisdictions.",
        ],
      },
      {
        type: "p",
        text: "The Irish Department of Foreign Affairs advises people considering medical, dental or cosmetic procedures in Turkey to research providers independently, understand the proposed treatment and its risks, review the agreement and clarify follow-up arrangements. It also warns that the department cannot provide financial or legal assistance to people who encounter difficulties following treatment abroad.",
      },
      {
        type: "p",
        text: "Having a dentist available locally does not eliminate complications, but access to timely assessment and continuity of care can make managing them considerably easier.",
      },

      { type: "h2", text: "When cheap treatment becomes expensive" },
      {
        type: "p",
        text: "The advertised price is only one part of the financial decision. A fair comparison should include the entire treatment pathway, not simply the initial procedure. Consider the following potential expenses:",
      },
      {
        type: "ul",
        items: [
          "Initial treatment abroad.",
          "Flights, accommodation and time away from work.",
          "Additional visits if treatment takes longer than expected.",
          "Investigations and consultations after returning home.",
          "Treatment of infection, gum disease or persistent pain.",
          "Replacement of poorly fitting or damaged restorations.",
          "Root canal treatment or extraction of compromised teeth.",
          "Bone grafting or other surgical procedures where indicated.",
          "Definitive corrective restorations and future maintenance.",
        ],
      },
      {
        type: "p",
        text: "A low initial price can therefore represent poor value if the treatment is unnecessarily extensive, fails prematurely or requires major corrective work. Conversely, a higher price does not automatically guarantee better dentistry. Patients should compare the clinical plan, the clinician's qualifications and experience, the materials, the follow-up arrangements and the overall expected cost. The cheapest treatment is not necessarily the most economical treatment over a lifetime.",
      },

      { type: "h2", text: "What about the materials used?" },
      {
        type: "p",
        text: "Patients are often shown attractive photographs and told that premium materials will be used. However, the name of a material alone does not establish the quality of the final result. The outcome depends on much more than whether a crown is made from zirconia, another ceramic or a different restorative material. Important factors include:",
      },
      {
        type: "ul",
        items: [
          "Whether the restoration is appropriate for the tooth and clinical situation.",
          "The accuracy of the preparation and fit.",
          "The design of the margins and contact points.",
          "The bite and distribution of chewing forces.",
          "The laboratory process and quality control.",
          "The clinician's planning, execution and follow-up.",
        ],
      },
      {
        type: "p",
        text: "The same principle applies to implants. A recognised implant brand is important information, but it cannot compensate for poor diagnosis, inappropriate positioning, inadequate surgical planning or insufficient maintenance. Patients should ask for the exact product and component details and retain them with their dental records.",
      },

      { type: "h2", text: "Short treatment timelines can create unrealistic expectations" },
      {
        type: "p",
        text: "Some dental tourism packages advertise extensive treatment within a few days. Certain procedures can be completed within a short visit, and immediate provisional restorations or carefully selected immediate implant protocols may be appropriate in specific circumstances. However, not every patient can safely follow the same timeline.",
      },
      {
        type: "p",
        text: "In implant dentistry, bone healing and integration take time. In restorative dentistry, the condition of the teeth, the health of the gums, the need for root canal treatment and the complexity of the bite all influence the appropriate sequence of care. A treatment plan should be based on the patient's clinical needs, not simply on the departure date of a flight.",
      },
      {
        type: "p",
        text: "Be cautious if you feel pressured to make an immediate decision, if extensive treatment is recommended before a thorough examination, or if you are not given sufficient time to consider the alternatives.",
      },

      { type: "h2", text: "Questions to ask before travelling abroad" },
      {
        type: "p",
        text: "If you are considering treatment in Turkey or another country, preparation can reduce uncertainty and help you make an informed decision. Before committing, ask the treating clinic:",
      },
      {
        type: "ul",
        items: [
          "What is the diagnosis for each tooth that requires treatment?",
          "Why is each proposed crown, veneer or implant necessary?",
          "What less invasive alternatives are available?",
          "How much natural tooth structure will need to be removed?",
          "Who will perform the surgery and the restorative treatment?",
          "What are the principal risks and likely long-term maintenance requirements?",
          "What happens if a tooth needs root canal treatment or an implant fails?",
          "What follow-up appointments are included?",
          "Who will pay for corrective treatment if a complication develops?",
          "Will I receive complete clinical records, X-rays, implant details and a written treatment plan?",
        ],
      },
      {
        type: "p",
        text: "It is also sensible to seek an independent assessment from your regular dentist before undergoing extensive or irreversible treatment. A second opinion can help establish whether the proposed treatment is necessary and whether a more conservative option is available.",
      },

      { type: "h2", text: "Is dental treatment in Ireland always better?" },
      {
        type: "p",
        text: "It would be misleading to claim that every Irish clinic provides better treatment than every overseas clinic. Excellent dentistry can be found in many countries, and poor dentistry can occur anywhere. Similarly, higher fees alone do not guarantee better outcomes. The more useful comparison is between the actual treatment plans and the standards of care offered by individual providers.",
      },
      {
        type: "p",
        text: "When comparing clinics, look for:",
      },
      {
        type: "ul",
        items: [
          "Appropriate professional registration and relevant clinical experience.",
          "A thorough examination and clear diagnosis.",
          "A written treatment plan with alternatives.",
          "Transparent fees and an explanation of what is included.",
          "Clear communication and informed consent.",
          "Access to follow-up care and management of complications.",
          "Appropriate clinical records and long-term maintenance arrangements.",
        ],
      },
      {
        type: "p",
        text: "Choosing a dentist locally may make communication, reviews and corrective treatment more accessible. It also makes it easier to establish an ongoing professional relationship rather than relying on occasional visits to a clinic abroad.",
      },

      { type: "h2", text: "Your teeth are worth more than a holiday package" },
      {
        type: "p",
        text: "Dental tourism can appear financially attractive, particularly when the advertised price includes accommodation and travel. But dentistry is a long-term investment in health, function and quality of life. Unnecessary tooth preparation cannot be undone. Gum disease and bone loss can have lasting consequences. Implant complications may require additional surgery. And restorative work that looks excellent in photographs may still need years of careful maintenance.",
      },
      {
        type: "p",
        text: "At Lucan Dental & Implantology Centre, we believe that good dentistry begins with a proper assessment, honest communication and treatment that is appropriate for the individual patient. Considering crowns, veneers or dental implants? Arrange a consultation before committing to extensive treatment.",
      },
      {
        type: "p",
        text: "Every patient is different. Dental treatment abroad can be appropriate when carefully planned and delivered by a suitably qualified provider. The purpose of this article is to encourage informed decisions, not to suggest that all overseas treatment is unsafe.",
      },
    ],
    relatedTreatments: ["dental-implants", "veneers", "dental-crowns"],
  },
];

export const publishedPosts = posts
  .filter((post) => post.status === "published")
  .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));

export function getPost(slug: string): Post | undefined {
  return publishedPosts.find((post) => post.slug === slug);
}
