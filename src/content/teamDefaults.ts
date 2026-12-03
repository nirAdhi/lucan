/**
 * The clinical team as supplied by the practice - the starting content for the `dentists`
 * table, and what the site shows if that table cannot be reached.
 *
 * Two readers, one copy:
 *  - prisma/seed.ts upserts these rows by slug (array order becomes display order).
 *  - content/team.ts falls back to them when Postgres is unavailable, so a database
 *    outage shows the team as last committed instead of an error page.
 *
 * Once the site is live the admin at /admin/dentists is where the practice edits the team.
 * Re-running the seed overwrites those edits with what is here, so bring this file up to
 * date first if it is ever re-run.
 *
 * Photos are the practice's own portraits, committed under public/team at 800x1000.
 * `photoUrl: null` renders an initials avatar until a portrait is supplied.
 *
 * Removing a row here does not remove it from a database that was already seeded: the seed
 * only upserts. Delete the dentist in /admin/dentists as well.
 *
 * No imports, on purpose: the seed script runs outside Next and cannot resolve "@/".
 */
export type TeamSeedRow = {
  slug: string;
  name: string;
  role: string;
  qualifications: string;
  summary: string;
  bio: string[];
  specialities: string[];
  tags: string[];
  treatments: string[];
  photoUrl: string | null;
  registration: string | null;
  languages: string[];
  seoTitle: string;
  seoDescription: string;
};

export const teamDefaults: TeamSeedRow[] = [
  {
    slug: "dr-tomas-henriksen",
    name: "Dr. Tomas Henriksen",
    role: "Periodontist & Implant Dentist",
    qualifications: "DDS MSc",
    summary:
      "Postgraduate-trained in advanced gum care and dental implants, leading implant and periodontal treatment at the practice.",
    bio: [
      "Dr. Tomas Henriksen has received extensive postgraduate training in advanced gum care (periodontology) and especially in the provision of dental implants. He provides a comprehensive service, including surgical and non-surgical therapy and the monitoring that follows treatment.",
      "He leads periodontal therapy at Lucan Dental & Implantology Centre, and plans implant treatment using the practice's on-site OPG and CT imaging.",
      "If you are concerned about loose teeth or receding gums, or there is a missing tooth you would like to replace, the practice can arrange a consultation with him. Dentists can also refer patients to him directly.",
    ],
    specialities: [
      "Periodontology (advanced gum care)",
      "Dental implants",
      "Surgical and non-surgical periodontal therapy",
    ],
    tags: ["Implants", "Gum care", "Periodontology"],
    treatments: ["dental-implants"],
    photoUrl: "/team/dr-tomas-henriksen.jpg",
    registration: null,
    languages: [],
    seoTitle: "Dr. Tomas Henriksen | Periodontist & Implant Dentist, Lucan | LDIC",
    seoDescription:
      "Dr. Tomas Henriksen (DDS MSc) is a periodontist and implant dentist at Lucan Dental & Implantology Centre, Lucan Village, Co. Dublin.",
  },
  {
    slug: "dr-siarhei-aksiuchyts",
    name: "Dr. Siarhei Aksiuchyts",
    role: "Oral Surgeon & Implant Dentist",
    qualifications: "DDS MSc",
    summary:
      "Dental surgeon and implant dentist with advanced training in oral and maxillofacial surgery, bone augmentation and digital implantology.",
    bio: [
      "Dr. Siarhei (Serge) Aksiuchyts is a dental surgeon and implant dentist with advanced training in oral and maxillofacial surgery. He completed over 1,800 hours of specialist training at the Riga Stradins University Institute of Stomatology, gaining extensive experience in implant placement, bone augmentation, sinus lifts and digital implantology.",
      "His surgical experience also includes taking part in complex orthognathic and facial reconstruction procedures. He is committed to patient-centred care and to continually advancing his expertise in modern surgical and implant dentistry.",
    ],
    specialities: [
      "Oral and maxillofacial surgery",
      "Implant placement",
      "Bone augmentation and sinus lifts",
      "Digital implantology",
    ],
    tags: ["Oral surgery", "Implants", "Bone grafting"],
    treatments: ["dental-implants", "wisdom-teeth-removal"],
    photoUrl: "/team/dr-siarhei-aksiuchyts.jpg",
    registration: null,
    languages: [],
    seoTitle: "Dr. Siarhei Aksiuchyts | Oral Surgeon & Implant Dentist, Lucan | LDIC",
    seoDescription:
      "Dr. Siarhei Aksiuchyts (DDS MSc) is an oral surgeon and implant dentist at Lucan Dental & Implantology Centre, Lucan Village, Co. Dublin.",
  },
  {
    slug: "dr-nicole-mursalova",
    name: "Dr. Nicole Mursalova",
    role: "General & Cosmetic Dentist",
    qualifications: "DDS",
    summary:
      "General and cosmetic dentist working across clear aligner orthodontics, aesthetic dentistry and root canal treatment.",
    bio: [
      "Dr. Nicole Mursalova is passionate about helping patients achieve healthy, confident smiles through gentle, precise and personalised treatment.",
      "Her work covers general dentistry, clear aligner orthodontics, aesthetic dentistry and endodontics (root canal treatment).",
    ],
    specialities: [
      "General dentistry",
      "Clear aligner orthodontics",
      "Aesthetic dentistry",
      "Endodontics (root canal treatment)",
    ],
    tags: ["Cosmetic", "Clear aligners", "Root canal"],
    treatments: ["invisalign", "teeth-whitening", "composite-bonding", "root-canal", "veneers"],
    photoUrl: "/team/dr-nicole-mursalova.jpg",
    registration: null,
    languages: [],
    seoTitle: "Dr. Nicole Mursalova | General & Cosmetic Dentist, Lucan | LDIC",
    seoDescription:
      "Dr. Nicole Mursalova (DDS) is a general and cosmetic dentist at Lucan Dental & Implantology Centre, Lucan Village, Co. Dublin.",
  },
  {
    slug: "dr-mariam-al-quzweeni",
    name: "Dr. Mariam Al-Quzweeni",
    role: "General Dentist",
    qualifications: "DMD",
    summary:
      "General dentist with over 12 years of experience, working across general dentistry and clear aligners, with a warm approach for anxious patients.",
    bio: [
      "Dr. Mariam Al-Quzweeni is a compassionate and friendly dentist who believes every smile deserves care and confidence. Known for her warmth and approachable manner, she creates a welcoming atmosphere for patients, especially those who feel anxious about visiting the dentist.",
      "She graduated from the Faculty of Dental Medicine at Titu Maiorescu University in Bucharest and has over 12 years of professional experience. Her work spans general dentistry and clear aligner treatment.",
      "She enjoys connecting with people of all ages, particularly older patients, and takes pride in making every patient feel at ease.",
    ],
    specialities: [
      "General dentistry",
      "Clear aligners",
      "Care for nervous patients",
      "Care for older patients",
    ],
    tags: ["General", "Clear aligners", "Anxious patients"],
    treatments: ["invisalign"],
    photoUrl: "/team/dr-mariam-al-quzweeni.jpg",
    registration: null,
    languages: [],
    seoTitle: "Dr. Mariam Al-Quzweeni | General Dentist, Lucan | LDIC",
    seoDescription:
      "Dr. Mariam Al-Quzweeni (DMD) is a general dentist at Lucan Dental & Implantology Centre, Lucan Village, Co. Dublin, working across general dentistry and clear aligners.",
  },
  {
    slug: "dr-renuka-yadav",
    name: "Dr. Renuka Yadav",
    role: "General & Cosmetic Dentist",
    // TODO(verify): the practice's bio gives the year and country but not the degree title.
    qualifications: "",
    summary:
      "General dentist with over 12 years of clinical experience and a particular interest in restorative and cosmetic dentistry.",
    bio: [
      "Dr. Renuka Yadav qualified as a dentist in India in 2013 and has been practising in Ireland since 2022. With over 12 years of clinical experience, she provides comprehensive general dental care with a particular interest in restorative and cosmetic dentistry, including composite bonding and smile design.",
      "Known for her calm and reassuring approach, she is particularly passionate about helping nervous and anxious patients feel comfortable and confident throughout their treatment. Outside of dentistry, she is a proud mum and devoted dog lover who enjoys spending time with her family.",
    ],
    specialities: [
      "General dentistry",
      "Restorative dentistry",
      "Cosmetic dentistry and smile design",
      "Composite bonding",
      "Care for nervous patients",
    ],
    tags: ["Cosmetic", "Composite bonding", "Anxious patients"],
    treatments: ["composite-bonding", "veneers", "teeth-whitening"],
    photoUrl: "/team/dr-renuka-yadav.jpg",
    registration: null,
    languages: [],
    seoTitle: "Dr. Renuka Yadav | General & Cosmetic Dentist, Lucan | LDIC",
    seoDescription:
      "Dr. Renuka Yadav is a general and cosmetic dentist at Lucan Dental & Implantology Centre, Lucan Village, Co. Dublin, with an interest in composite bonding and smile design.",
  },
  {
    slug: "dr-ioana-crina-hofman",
    name: "Dr. Ioana Crina Hofman",
    role: "General Dentist",
    // TODO(verify): the practice's bio names the university but not the degree title.
    qualifications: "",
    summary:
      "General dentist with particular interests in periodontal (gum) treatment and children's dentistry.",
    bio: [
      "Dr. Ioana Crina Hofman is a general dentist who graduated from the Gr. T. Popa University of Medicine and Pharmacy in Iași, Romania. She provides comprehensive general dental care with particular interests in periodontal (gum) treatments and children's dentistry.",
      "Known for her gentle, reassuring approach, she is passionate about creating a comfortable experience for patients of all ages, particularly children and those who may feel anxious about dental treatment. She welcomes both new and existing patients.",
    ],
    specialities: [
      "General dentistry",
      "Periodontal (gum) treatment",
      "Children's dentistry",
      "Care for nervous patients",
    ],
    tags: ["General", "Gum care", "Children"],
    treatments: [],
    photoUrl: "/team/dr-ioana-crina-hofman.jpg",
    registration: null,
    languages: [],
    seoTitle: "Dr. Ioana Crina Hofman | General Dentist, Lucan | LDIC",
    seoDescription:
      "Dr. Ioana Crina Hofman is a general dentist at Lucan Dental & Implantology Centre, Lucan Village, Co. Dublin, with interests in gum treatment and children's dentistry.",
  },
];
