import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { deleteDentist } from "./actions";
import { DeleteButton } from "./DeleteButton";

export const dynamic = "force-dynamic";

export default async function DentistsListPage() {
  const dentists = await prisma.dentist.findMany({ orderBy: { order: "asc" } });

  return (
    <div>
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Team</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-500">
            Everyone listed here appears on the public team page, in this order. Add someone
            when they join, change their photo or details with Edit, and remove them when
            they leave. Changes show on the site straight away.
          </p>
        </div>
        <Link
          href="/admin/dentists/new"
          className="shrink-0 rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
        >
          Add team member
        </Link>
      </div>

      <ul className="mt-6 divide-y divide-ink-200 rounded-[var(--radius-card)] border border-ink-200 bg-white">
        {dentists.map((dentist) => (
          <li key={dentist.id} className="flex items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-4">
              {dentist.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={dentist.photoUrl}
                  alt=""
                  className="h-16 w-[3.2rem] rounded-lg object-cover object-top"
                />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">
                  {dentist.name
                    .split(" ")
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join("")}
                </span>
              )}
              <div>
                <p className="font-semibold text-ink-900">{dentist.name}</p>
                <p className="text-sm text-ink-500">{dentist.role}</p>
                {dentist.photoUrl ? null : (
                  <p className="mt-0.5 text-xs font-semibold text-gold-700">No photo yet</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href={`/admin/dentists/${dentist.id}`}
                className="text-sm font-semibold text-brand-700 hover:underline"
              >
                Edit
              </Link>
              <Link
                href={`/our-team/${dentist.slug}`}
                className="text-sm font-semibold text-ink-500 hover:underline"
              >
                View
              </Link>
              <DeleteButton name={dentist.name} action={deleteDentist.bind(null, dentist.id)} />
            </div>
          </li>
        ))}
        {dentists.length === 0 ? (
          <li className="p-5 text-sm text-ink-500">Nobody on the team yet. Add the first person above.</li>
        ) : null}
      </ul>
    </div>
  );
}
