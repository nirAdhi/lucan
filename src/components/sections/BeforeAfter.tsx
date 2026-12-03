import type { CaseStudy } from "@/content/caseStudies";

/**
 * Before and after photographs, side by side, each labelled.
 *
 * Shows only what the practice has published in /admin/case-studies with the patient's
 * consent ticked - content/caseStudies.ts filters on that - so there is never a stock or
 * borrowed photo standing in for a real case. With one case it is shown large; with more
 * they sit in two columns.
 */
export function BeforeAfter({ studies }: { studies: CaseStudy[] }) {
  if (studies.length === 0) return null;
  const single = studies.length === 1;

  return (
    <ul className={single ? "mx-auto max-w-4xl" : "grid gap-8 lg:grid-cols-2"}>
      {studies.map((study) => (
        <li key={study.id}>
          <figure>
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              <Photo src={study.beforePhotoUrl} label="Before" alt={`Before: ${study.treatmentLabel}`} />
              <Photo src={study.afterPhotoUrl} label="After" alt={`After: ${study.treatmentLabel}`} after />
            </div>
            <figcaption className={single ? "mt-5 text-center" : "mt-4"}>
              <p className="font-display text-xl text-ink-900">{study.treatmentLabel}</p>
              {study.caption ? (
                <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-600">{study.caption}</p>
              ) : null}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

function Photo({ src, label, alt, after }: { src: string; label: string; alt: string; after?: boolean }) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-[1.5rem] bg-ink-100 sm:rounded-[2rem]">
      {/* eslint-disable-next-line @next/next/no-img-element -- practice-supplied upload */}
      <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
      <span
        className={[
          "absolute left-3 top-3 rounded-full px-3.5 py-1 text-sm font-semibold shadow-[var(--shadow-soft)] sm:left-4 sm:top-4",
          after ? "bg-brand-700 text-white" : "bg-white text-ink-900",
        ].join(" ")}
      >
        {label}
      </span>
    </div>
  );
}
