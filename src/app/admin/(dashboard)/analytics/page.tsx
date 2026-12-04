import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

/**
 * Visitor statistics for the practice.
 *
 * Reads the first-party counter (analytics_hits, written by /api/hit) - not Google
 * Analytics. It therefore covers every visitor, including the ones who decline the cookie
 * banner, and holds nothing that identifies anyone.
 *
 * "Visitors" is the number of distinct browsers per day, added up over the period. The
 * same person visiting on two days counts twice, by design: the counter cannot recognise
 * anyone from one day to the next.
 */

export const dynamic = "force-dynamic";
export const metadata = { title: "Analytics | LDIC Admin" };

const RANGES = [7, 30, 90] as const;
/** Rows older than this are deleted when the page is opened. */
const KEEP_DAYS = 400;

const EVENT_LABELS: Record<string, string> = {
  booking_completed: "Appointment requests sent",
  lead_created: "Landing page enquiries sent",
  contact_form: "Contact forms sent",
  booking_started: "Booking forms started",
  book_click: "Clicks on Book Appointment",
  phone_click: "Clicks on the phone number",
};

const day = (date: Date) => date.toISOString().slice(0, 10);

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const days = RANGES.find((range) => String(range) === params.days) ?? 30;

  const now = new Date();
  const since = new Date(now);
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - (days - 1));

  let data: Awaited<ReturnType<typeof load>> | null = null;
  try {
    data = await load(since);
  } catch (error) {
    console.error("[analytics] could not read analytics_hits:", error instanceof Error ? error.message : error);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Analytics</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-500">
            Who is visiting the website and what they do. Counted by the site itself, without
            cookies, so it includes visitors who decline the cookie banner. Nothing here can
            identify a person.
          </p>
        </div>
        <nav aria-label="Period" className="flex gap-1 rounded-full border border-ink-200 bg-white p-1 text-sm">
          {RANGES.map((range) => (
            <Link
              key={range}
              href={`/admin/analytics?days=${range}`}
              aria-current={range === days ? "page" : undefined}
              className={`rounded-full px-4 py-1.5 font-semibold ${
                range === days ? "bg-brand-700 text-white" : "text-ink-600 hover:bg-ink-50"
              }`}
            >
              {range} days
            </Link>
          ))}
        </nav>
      </div>

      {!data ? (
        <p className="mt-8 rounded-[var(--radius-card)] border border-urgent-100 bg-urgent-50 p-5 text-sm text-urgent-700">
          The statistics could not be read from the database. If the site has just been
          deployed, the database migration may not have been run yet.
        </p>
      ) : data.pageviews === 0 && data.events.length === 0 ? (
        <p className="mt-8 rounded-[var(--radius-card)] border border-ink-200 bg-white p-6 text-sm text-ink-600">
          No visits have been recorded in the last {days} days yet. Figures appear here as
          soon as people start visiting the live site.
        </p>
      ) : (
        <Dashboard data={data} days={days} since={since} now={now} />
      )}
    </div>
  );
}

async function load(since: Date) {
  // Housekeeping first: nothing older than the retention period is kept.
  const cutoff = new Date();
  cutoff.setUTCDate(cutoff.getUTCDate() - KEEP_DAYS);
  await prisma.analyticsHit.deleteMany({ where: { createdAt: { lt: cutoff } } });

  const where = { createdAt: { gte: since } };
  const views = { ...where, kind: "pageview" };

  const [daily, pages, referrers, sources, devices, events, enquiryPaths] = await Promise.all([
    // Per day: page views and distinct visitors. Raw SQL because "count distinct per day"
    // is not expressible in Prisma's groupBy. No user input reaches this query.
    prisma.$queryRaw<{ day: Date; views: bigint; visitors: bigint }[]>`
      SELECT date_trunc('day', "createdAt") AS day,
             count(*) AS views,
             count(DISTINCT "visitor") AS visitors
      FROM "analytics_hits"
      WHERE "kind" = 'pageview' AND "createdAt" >= ${since}
      GROUP BY 1 ORDER BY 1`,
    prisma.analyticsHit.groupBy({ by: ["path"], where: views, _count: { _all: true }, orderBy: { _count: { path: "desc" } }, take: 12 }),
    prisma.analyticsHit.groupBy({ by: ["referrer"], where: { ...views, referrer: { not: null } }, _count: { _all: true }, orderBy: { _count: { referrer: "desc" } }, take: 8 }),
    prisma.analyticsHit.groupBy({ by: ["source", "medium", "campaign"], where: { ...views, source: { not: null } }, _count: { _all: true }, orderBy: { _count: { source: "desc" } }, take: 8 }),
    prisma.analyticsHit.groupBy({ by: ["device"], where: views, _count: { _all: true } }),
    prisma.analyticsHit.groupBy({ by: ["kind"], where: { ...where, kind: { not: "pageview" } }, _count: { _all: true } }),
    prisma.analyticsHit.groupBy({ by: ["path"], where: { ...where, kind: { in: ["booking_completed", "lead_created", "contact_form"] } }, _count: { _all: true }, orderBy: { _count: { path: "desc" } }, take: 6 }),
  ]);

  const pageviews = daily.reduce((sum, row) => sum + Number(row.views), 0);
  const visitors = daily.reduce((sum, row) => sum + Number(row.visitors), 0);

  return { daily, pages, referrers, sources, devices, events, enquiryPaths, pageviews, visitors };
}

type Data = Awaited<ReturnType<typeof load>>;

function Dashboard({ data, days, since, now }: { data: Data; days: number; since: Date; now: Date }) {
  const count = (kind: string) => data.events.find((event) => event.kind === kind)?._count._all ?? 0;
  const enquiries = count("booking_completed") + count("lead_created") + count("contact_form");

  // Every day in the period, including the ones with no visits, so gaps show as gaps.
  const byDay = new Map(data.daily.map((row) => [day(row.day), row]));
  const series: { date: string; views: number; visitors: number }[] = [];
  for (const cursor = new Date(since); cursor <= now; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const row = byDay.get(day(cursor));
    series.push({ date: day(cursor), views: Number(row?.views ?? 0), visitors: Number(row?.visitors ?? 0) });
  }

  const deviceTotal = data.devices.reduce((sum, row) => sum + row._count._all, 0) || 1;

  return (
    <>
      <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="Visitors" value={data.visitors} note="Distinct browsers per day, added up" />
        <Tile label="Page views" value={data.pageviews} note={`${(data.pageviews / Math.max(data.visitors, 1)).toFixed(1)} pages per visitor`} />
        <Tile label="Enquiries sent" value={enquiries} note="Booking, landing page and contact forms" />
        <Tile label="Phone number clicks" value={count("phone_click")} note="Taps or clicks on the number" />
      </dl>

      <Panel title="Visitors per day" className="mt-6">
        <DailyChart series={series} days={days} />
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Most viewed pages">
          <Ranked rows={data.pages.map((row) => ({ label: row.path, value: row._count._all }))} unit="views" />
        </Panel>

        <Panel title="What visitors did">
          <Ranked
            rows={Object.entries(EVENT_LABELS)
              .map(([kind, label]) => ({ label, value: count(kind) }))
              .filter((row) => row.value > 0)}
            unit="times"
            empty="No bookings, enquiries or phone clicks recorded in this period."
          />
          {data.enquiryPaths.length > 0 ? (
            <p className="mt-4 border-t border-ink-100 pt-4 text-sm text-ink-600">
              Enquiries came from:{" "}
              {data.enquiryPaths.map((row) => `${row.path} (${row._count._all})`).join(", ")}
            </p>
          ) : null}
        </Panel>

        <Panel title="Where visitors came from">
          <Ranked
            rows={data.referrers.map((row) => ({ label: row.referrer ?? "", value: row._count._all }))}
            unit="views"
            empty="No visits from other websites yet. Visitors who type the address or use a bookmark are not listed here."
          />
        </Panel>

        <Panel title="Campaigns">
          <Ranked
            rows={data.sources.map((row) => ({
              label: [row.source, row.medium, row.campaign].filter(Boolean).join(" / "),
              value: row._count._all,
            }))}
            unit="views"
            empty="No tagged campaign traffic yet. Ads and emails that link to the site with utm_source appear here."
          />
        </Panel>

        <Panel title="Devices">
          <Ranked
            rows={["mobile", "desktop", "tablet"]
              .map((device) => {
                const value = data.devices.find((row) => row.device === device)?._count._all ?? 0;
                return {
                  label: `${device.charAt(0).toUpperCase()}${device.slice(1)} (${Math.round((value / deviceTotal) * 100)}%)`,
                  value,
                };
              })
              .filter((row) => row.value > 0)}
            unit="views"
          />
        </Panel>
      </div>
    </>
  );
}

function Tile({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-ink-200 bg-white p-5">
      <dt className="text-sm font-semibold text-ink-500">{label}</dt>
      <dd className="mt-1 font-display text-4xl text-ink-900">{value.toLocaleString("en-IE")}</dd>
      <dd className="mt-1 text-xs text-ink-500">{note}</dd>
    </div>
  );
}

function Panel({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={`rounded-[var(--radius-card)] border border-ink-200 bg-white p-6 ${className ?? ""}`}>
      <h2 className="text-base font-semibold text-ink-900">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/**
 * One series (visitors), so one colour and no legend: the panel title names it. Each bar
 * has a native tooltip with the exact figures, and the same numbers are in the table
 * underneath for anyone who cannot use the chart.
 */
function DailyChart({ series, days }: { series: { date: string; views: number; visitors: number }[]; days: number }) {
  const max = Math.max(...series.map((point) => point.visitors), 1);
  const short = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IE", { day: "numeric", month: "short", timeZone: "UTC" });
  // A label under roughly eight bars, however many days are shown.
  const every = Math.ceil(series.length / 8);

  return (
    <>
      <div className="flex items-start gap-3">
        <div className="flex h-44 flex-col justify-between text-right text-xs text-ink-400" aria-hidden="true">
          <span>{max}</span>
          <span>0</span>
        </div>
        <div className="min-w-0 flex-1">
          <div
            role="img"
            aria-label={`Visitors per day over the last ${days} days. The figures are in the table below.`}
            className="flex h-44 items-end gap-[2px] border-b border-ink-200"
          >
            {series.map((point) => (
              <div
                key={point.date}
                title={`${short(point.date)}: ${point.visitors} visitors, ${point.views} page views`}
                className="group flex h-full flex-1 items-end"
              >
                <div
                  className="w-full rounded-t-[4px] bg-brand-600 transition-colors group-hover:bg-brand-800"
                  style={{ height: `${(point.visitors / max) * 100}%`, minHeight: point.visitors > 0 ? 2 : 0 }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex gap-[2px] text-[0.7rem] text-ink-500" aria-hidden="true">
            {series.map((point, index) => (
              <span key={point.date} className="flex-1 overflow-visible whitespace-nowrap">
                {index % every === 0 ? short(point.date) : ""}
              </span>
            ))}
          </div>
        </div>
      </div>

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold text-brand-700">Show the figures as a table</summary>
        <table className="mt-3 w-full max-w-md text-left">
          <thead className="text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="py-1.5 font-semibold">Day</th>
              <th className="py-1.5 text-right font-semibold">Visitors</th>
              <th className="py-1.5 text-right font-semibold">Page views</th>
            </tr>
          </thead>
          <tbody>
            {[...series].reverse().map((point) => (
              <tr key={point.date} className="border-t border-ink-100">
                <td className="py-1.5 text-ink-700">{short(point.date)}</td>
                <td className="py-1.5 text-right tabular-nums text-ink-900">{point.visitors}</td>
                <td className="py-1.5 text-right tabular-nums text-ink-900">{point.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}

/** A ranked list with a bar behind each row, longest first. Text carries the numbers. */
function Ranked({ rows, unit, empty }: { rows: { label: string; value: number }[]; unit: string; empty?: string }) {
  if (rows.length === 0) {
    return <p className="text-sm text-ink-500">{empty ?? "Nothing recorded in this period."}</p>;
  }
  const max = Math.max(...rows.map((row) => row.value), 1);

  return (
    <ul className="grid gap-1.5">
      {rows.map((row) => (
        <li key={row.label} className="relative overflow-hidden rounded-lg">
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 rounded-lg bg-brand-100"
            style={{ width: `${(row.value / max) * 100}%` }}
          />
          <span className="relative flex items-center justify-between gap-4 px-3 py-2 text-sm">
            <span className="truncate text-ink-800">{row.label}</span>
            <span className="shrink-0 tabular-nums font-semibold text-ink-900">
              {row.value.toLocaleString("en-IE")} <span className="font-normal text-ink-500">{unit}</span>
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
