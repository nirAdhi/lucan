import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { deleteEnquiry, setEnquiryStatus } from "./actions";
import { ENQUIRY_STATUSES, STATUS_LABELS, type EnquiryStatus } from "./status";

/**
 * Everyone who has sent an enquiry through the website: the booking form and every quiz.
 *
 * Each card shows who to call, what they asked for, and the answers they gave in the quiz,
 * so reception knows what the call is about before they ring. Laid out as cards, not a
 * table, because this is most often opened on a phone at the front desk.
 *
 * This is personal data. It is only reachable by a signed-in admin, it is never cached,
 * and "Delete" removes the record for good.
 */

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiries | LDIC Admin" };

/** The most enquiries shown on one screen. Older ones are still in the database. */
const PAGE_SIZE = 200;

const FILTERS = ["new", "contacted", "booked", "closed", "all"] as const;
type Filter = (typeof FILTERS)[number];

/** Where the enquiry was sent from, in words reception would use. */
function sourceLabel(source: string): string {
  if (source === "booking-form") return "Booking form";
  if (source === "quiz:finder") return "Homepage quiz";
  if (source.startsWith("quiz:lp-")) return `Ad page quiz: ${source.slice(8).replace(/-/g, " ")}`;
  if (source.startsWith("quiz:treatment-")) {
    return `Treatment page quiz: ${source.slice(15).replace(/-/g, " ")}`;
  }
  return source;
}

const when = new Intl.DateTimeFormat("en-IE", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Dublin",
});

type Pair = { question: string; answer: string };

/** The stored answers are JSON: read them defensively, never assume the shape. */
function readPairs(value: unknown): Pair[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const { question, answer } = item as Record<string, unknown>;
    return typeof question === "string" && typeof answer === "string" ? [{ question, answer }] : [];
  });
}

/** Campaign details (utm_source and so on), as label/value rows. */
function readAttribution(value: unknown): Pair[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  return Object.entries(value as Record<string, unknown>).flatMap(([question, answer]) =>
    typeof answer === "string" && answer ? [{ question, answer: answer.slice(0, 120) }] : [],
  );
}

const STATUS_STYLES: Record<EnquiryStatus, string> = {
  new: "bg-gold-100 text-ink-900",
  contacted: "bg-brand-50 text-brand-800",
  booked: "bg-brand-600 text-white",
  closed: "bg-ink-100 text-ink-600",
};

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const filter: Filter = FILTERS.find((value) => value === params.show) ?? "new";

  let data: Awaited<ReturnType<typeof load>> | null = null;
  try {
    data = await load(filter);
  } catch (error) {
    console.error("[enquiries] could not read enquiries:", error instanceof Error ? error.message : error);
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink-900">Enquiries</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-500">
        Everyone who has asked for a call back or an appointment through the website, newest
        first, with the answers they gave. Mark each one as you deal with it.
      </p>

      <nav aria-label="Show" className="mt-6 flex flex-wrap gap-2 text-sm">
        {FILTERS.map((value) => {
          const count = value === "all" ? data?.total : data?.counts[value];
          const active = value === filter;
          return (
            <Link
              key={value}
              href={value === "new" ? "/admin/enquiries" : `/admin/enquiries?show=${value}`}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 font-medium ${
                active
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-ink-200 bg-white text-ink-600 hover:border-brand-300"
              }`}
            >
              {value === "all" ? "All" : STATUS_LABELS[value]}
              {typeof count === "number" ? (
                <span className={active ? "text-brand-50" : "text-ink-400"}>{count}</span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {!data ? (
        <p className="mt-8 rounded-2xl border border-ink-200 bg-white p-6 text-sm text-ink-600">
          The enquiries could not be loaded. If the site was just updated, check the database
          migration has run.
        </p>
      ) : data.enquiries.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-ink-200 bg-white p-6 text-sm text-ink-600">
          {filter === "new" ? "No new enquiries. You are up to date." : "Nothing here yet."}
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 lg:grid-cols-2">
          {data.enquiries.map((enquiry) => {
            const status = (ENQUIRY_STATUSES as readonly string[]).includes(enquiry.status)
              ? (enquiry.status as EnquiryStatus)
              : "new";
            const answers = readPairs(enquiry.answers);
            const campaign = readAttribution(enquiry.attribution);
            const wanted = [enquiry.treatment, enquiry.reason].filter(Boolean).join(" · ");

            return (
              <li key={enquiry.id} className="rounded-2xl border border-ink-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                  <h2 className="break-words text-lg font-semibold text-ink-900">{enquiry.name}</h2>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
                  >
                    {STATUS_LABELS[status]}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink-500">
                  {when.format(enquiry.createdAt)} &middot; {sourceLabel(enquiry.source)}
                  {enquiry.page ? ` · ${enquiry.page}` : ""}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`tel:${enquiry.phone.replace(/[^\d+]/g, "")}`}
                    className="inline-flex min-h-11 items-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Call {enquiry.phone}
                  </a>
                  {enquiry.email ? (
                    <a
                      href={`mailto:${enquiry.email}`}
                      className="inline-flex min-h-11 max-w-full items-center break-all rounded-full border border-ink-200 px-5 text-sm font-semibold text-ink-700 hover:border-brand-300"
                    >
                      {enquiry.email}
                    </a>
                  ) : null}
                </div>

                <dl className="mt-4 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
                  <Row label="Asked for" value={wanted} />
                  <Row label="Patient" value={enquiry.isNewPatient ? "New patient" : "Existing patient"} />
                  <Row label="Dentist" value={enquiry.dentist} />
                  <Row
                    label="Preferred"
                    value={[enquiry.preferredDate, enquiry.preferredTime].filter(Boolean).join(", ")}
                  />
                  <Row label="Message" value={enquiry.message} />
                  <Row label="News and offers" value={enquiry.marketingConsent ? "Agreed to receive" : null} />
                </dl>

                {answers.length > 0 ? (
                  <div className="mt-4 rounded-xl bg-ink-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                      Their answers
                    </p>
                    <dl className="mt-2 grid gap-1.5 text-sm">
                      {answers.map((pair) => (
                        <div key={pair.question} className="flex flex-wrap justify-between gap-x-4">
                          <dt className="text-ink-500">{pair.question}</dt>
                          <dd className="font-medium text-ink-900">{pair.answer}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}

                {campaign.length > 0 ? (
                  <details className="mt-3 text-sm text-ink-500">
                    <summary className="cursor-pointer font-medium">How they found the site</summary>
                    <dl className="mt-2 grid gap-1">
                      {campaign.map((pair) => (
                        <div key={pair.question} className="flex flex-wrap gap-x-2">
                          <dt>{pair.question}:</dt>
                          <dd className="break-all text-ink-700">{pair.answer}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                ) : null}

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink-100 pt-4">
                  {ENQUIRY_STATUSES.filter((value) => value !== status).map((value) => (
                    <form key={value} action={setEnquiryStatus.bind(null, enquiry.id, value)}>
                      <button
                        type="submit"
                        className="min-h-10 rounded-full border border-ink-200 px-4 text-sm font-medium text-ink-700 hover:border-brand-300 hover:text-brand-700"
                      >
                        {value === "new" ? "Back to new" : `Mark ${STATUS_LABELS[value].toLowerCase()}`}
                      </button>
                    </form>
                  ))}
                  <details className="ml-auto text-sm">
                    <summary className="cursor-pointer px-2 py-2 text-ink-400 hover:text-urgent-700">
                      Delete
                    </summary>
                    <form action={deleteEnquiry.bind(null, enquiry.id)} className="mt-1">
                      <button
                        type="submit"
                        className="min-h-10 rounded-full bg-urgent-600 px-4 text-sm font-semibold text-white"
                      >
                        Delete for good
                      </button>
                    </form>
                  </details>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {data && data.shown < data.matching ? (
        <p className="mt-6 text-sm text-ink-500">
          Showing the newest {data.shown} of {data.matching}.
        </p>
      ) : null}
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <>
      <dt className="text-ink-500">{label}</dt>
      <dd className="whitespace-pre-line break-words text-ink-900">{value}</dd>
    </>
  );
}

async function load(filter: Filter) {
  const where = filter === "all" ? {} : { status: filter };
  const [enquiries, grouped] = await Promise.all([
    prisma.enquiry.findMany({ where, orderBy: { createdAt: "desc" }, take: PAGE_SIZE }),
    prisma.enquiry.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const counts: Record<EnquiryStatus, number> = { new: 0, contacted: 0, booked: 0, closed: 0 };
  let total = 0;
  for (const row of grouped) {
    total += row._count._all;
    if ((ENQUIRY_STATUSES as readonly string[]).includes(row.status)) {
      counts[row.status as EnquiryStatus] = row._count._all;
    }
  }

  return {
    enquiries,
    counts,
    total,
    shown: enquiries.length,
    matching: filter === "all" ? total : counts[filter],
  };
}
