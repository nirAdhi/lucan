import { site } from "@/content/site";
import { Container, Section } from "@/components/ui/Layout";
import { PracticeTour } from "./PracticeTour";
import { PracticeVideo } from "./PracticeVideo";

/**
 * "Inside the practice": what the place is like, before the page gets to what is treated.
 *
 * A short heading beside the practice's film and, once photos are supplied, a photo tour
 * (PracticeTour.tsx, fed by `site.practicePhotos`). The six text points that used to sit
 * under the film (surgeries, atmosphere, imaging, sedation, written plan) were removed on
 * 2026-12-04 at the practice's request: too much to read. The same facts are still on the
 * About, New Patients and treatment pages.
 *
 * Stock pictures or footage of some other clinic must not be used here: this section is
 * the practice showing its own rooms.
 */

export function InsideThePractice() {
  const photos = site.practicePhotos;
  const video = site.practiceVideo;

  return (
    <Section tone="sand">
      <Container width="wide">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.5fr] lg:gap-16">
          <div className="lg:self-center">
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

          <div className="min-w-0 space-y-6">
            {video.src ? <PracticeVideo {...video} /> : null}
            {photos.length > 0 ? <PracticeTour stops={photos} /> : null}
          </div>
        </div>
      </Container>
    </Section>
  );
}
