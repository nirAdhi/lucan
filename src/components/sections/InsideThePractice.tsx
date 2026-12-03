import type { ReactNode } from "react";
import { site } from "@/content/site";
import { Container, Section } from "@/components/ui/Layout";

/**
 * "Inside the practice": what the place is like, before the page gets to what is treated.
 *
 * People choose a dentist partly on how the visit will feel, so this comes first: the
 * rooms, the atmosphere, the equipment in the building and how a visit is handled. Every
 * line is something the practice says about itself on ldic.ie (Our Practice, New Patients,
 * FAQ) or that is on its price list - nothing here is a claim invented for effect.
 *
 * PHOTOS: the section is built to lead with photographs of the practice (reception, a
 * surgery, the CT scanner). None have been supplied yet, so `site.practicePhotos` is empty
 * and the section shows the six points alone. Add photos there and the gallery appears.
 * Stock pictures or footage of some other clinic must not be used: this section is the
 * practice showing its own rooms.
 */

const POINTS: { title: string; body: string; icon: ReactNode }[] = [
  {
    title: "Bright, modern surgeries",
    body: "A modern clinic with a bright, contemporary design, equipped for everything from a check-up to implant surgery.",
    icon: <path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />,
  },
  {
    title: "A calm atmosphere",
    body: "Gentle scents and relaxing background music, chosen to take the edge off a dental visit.",
    icon: <path d="M12 21c-4-2.5-7-6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4-3 7.5-7 10Z" />,
  },
  {
    title: "A team that takes its time",
    body: "A friendly team who listen, explain what they have found and talk you through your options.",
    icon: <path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 19a5.5 5.5 0 0 1 11 0M16.5 11a2.5 2.5 0 1 0 0-5M17 14.200a4.8 4.8 0 0 1 4.5 4.8" />,
  },
  {
    title: "Imaging under one roof",
    body: "Digital X-rays, OPG and CT scanning are all in the building, so you are not sent elsewhere for a scan.",
    icon: <path d="M4 5h16v11H4zM9 20h6M12 16v4M8 9.500h3M8 12h6" />,
  },
  {
    title: "Help for nervous patients",
    body: "IV sedation is available for patients who would otherwise find treatment difficult.",
    icon: <path d="M12 3s6 6.2 6 10.500a6 6 0 0 1-12 0C6 9.2 12 3 12 3ZM9.5 14a2.5 2.5 0 0 0 2.5 2.5" />,
  },
  {
    title: "A clear, written plan",
    body: "From your first visit you are given a written treatment plan and the cost before anything begins.",
    icon: <path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />,
  },
];

export function InsideThePractice() {
  const photos = site.practicePhotos;

  return (
    <Section tone="sand">
      <Container width="wide">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.5fr] lg:gap-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
              Inside the practice
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl">
              A <em className="font-accent font-normal italic text-brand-600">calm</em>, modern
              clinic in Lucan Village
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-600">
              How a visit feels matters as much as the treatment. This is what to expect when
              you walk in.
            </p>
            <p className="mt-6 border-l-2 border-gold-500 pl-3.5 text-[0.95rem] text-ink-700">
              {site.address.street}, {site.address.landmark.charAt(0).toLowerCase() + site.address.landmark.slice(1)}
            </p>
          </div>

          <div>
            {photos.length > 0 ? (
              <ul className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {photos.slice(0, 4).map((photo, index) => (
                  <li
                    key={photo.src}
                    className={`overflow-hidden rounded-[var(--radius-card)] bg-ink-100 ${
                      index === 0 ? "col-span-2 row-span-2" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- practice-supplied */}
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      className="aspect-[4/3] h-full w-full object-cover"
                    />
                  </li>
                ))}
              </ul>
            ) : null}

            <ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-ink-200 bg-ink-200 sm:grid-cols-2">
              {POINTS.map((point) => (
                <li key={point.title} className="flex gap-4 bg-white p-6">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700"
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {point.icon}
                    </svg>
                  </span>
                  <div>
                    <h3 className="font-display text-xl leading-snug">{point.title}</h3>
                    <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-600">{point.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
