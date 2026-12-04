import { site } from "@/content/site";
import { Container, Section } from "@/components/ui/Layout";
import { PracticeMap } from "@/components/sections/LocationBlock";
import { ReachMap } from "@/components/sections/ReachMap";

const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  site.maps.query,
)}`;

/** "09:00" -> "9am", "17:30" -> "5:30pm". */
function clock(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "pm" : "am";
  const hour = hours % 12 === 0 ? 12 : hours % 12;
  return minutes ? `${hour}:${String(minutes).padStart(2, "0")}${suffix}` : `${hour}${suffix}`;
}

/**
 * "Easy to reach": how long the drive is, where the door is, when it is open, and a map.
 *
 * A local service page is judged on "is this near me" before anything clinical, so the
 * answer comes first as a drawn diagram of drive times from the towns patients actually
 * come from (ReachMap), on a dark band so it reads as one picture. Underneath sit the
 * address, the hours and the real map - the same always-visible embed the contact page
 * uses - and a directions link that works without it.
 *
 * Plain anchors, not next/link: this is used on the paid landing page, where a <Link>
 * would prefetch main-site JavaScript for an exit almost nobody takes.
 */
export function EasyToReach({ tone }: { tone?: "tint" }) {
  const weekday = site.hours[0];
  const nearest = [...site.driveTimes].sort((a, b) => a.minutes - b.minutes);

  return (
    <>
      <section className="overflow-hidden bg-brand-900 py-14 text-brand-50 sm:py-20">
        <Container width="wide">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-300">
                Easy to reach
              </p>
              <h2 className="mt-3 text-3xl text-white sm:text-4xl">
                In Lucan Village, a short drive from across{" "}
                <em className="font-accent font-normal italic text-brand-200">Dublin West</em>
              </h2>
              <p className="mt-5 max-w-md text-[1.02rem] leading-relaxed text-brand-100">
                The practice is in the centre of Lucan Village,{" "}
                {site.address.landmark.charAt(0).toLowerCase() + site.address.landmark.slice(1)},
                just off the N4
                {nearest.length >= 2
                  ? ` - about ${nearest[0].minutes} minutes from ${nearest[0].area} and ${nearest[1].minutes} from ${nearest[1].area}.`
                  : "."}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-ink-900 transition-colors hover:bg-gold-600"
                >
                  Get directions
                </a>
                <a
                  href={`tel:${site.phoneE164}`}
                  className="rounded-full border border-brand-50/40 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
                >
                  Call {site.phone}
                </a>
              </div>
            </div>

            <div>
              {/* Wider than the column on phones so the labels stay readable; the section
                  clips the overhang. */}
              <ReachMap className="-mx-3 block w-[calc(100%+1.5rem)] max-w-none sm:mx-0 sm:w-full" />
              <p className="mt-2 text-center text-xs text-brand-200/80">
                Approximate drive times in light traffic. Allow longer at rush hour.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Section tone={tone}>
        <Container width="wide">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.6fr] lg:items-stretch">
            <dl className="grid content-start gap-6 text-[0.95rem]">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                  Address
                </dt>
                <dd className="mt-1 leading-relaxed text-ink-700">
                  {site.address.street}
                  <br />
                  {site.address.locality}, {site.address.region}
                  <span className="block text-sm text-ink-500">{site.address.landmark}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                  Open
                </dt>
                <dd className="mt-1 leading-relaxed text-ink-700">
                  Monday to Friday, {clock(weekday.opens)} to {clock(weekday.closes)}
                  <span className="block text-sm text-ink-500">{site.hoursNote}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                  Phone
                </dt>
                <dd className="mt-1">
                  <a href={`tel:${site.phoneE164}`} className="font-semibold text-brand-700 underline">
                    {site.phone}
                  </a>
                </dd>
              </div>
            </dl>

            <PracticeMap className="lg:min-h-[24rem]" />
          </div>
        </Container>
      </Section>
    </>
  );
}
