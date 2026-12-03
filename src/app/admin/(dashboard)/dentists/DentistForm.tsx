import type { Dentist } from "@prisma/client";
import { PhotoField } from "./PhotoField";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-ink-300 bg-white px-4 py-2.5 text-ink-800 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30";
const labelClass = "block text-sm font-semibold text-ink-700";
const hintClass = "mt-1.5 text-xs text-ink-400";

export function DentistForm({
  dentist,
  allTreatments,
  action,
}: {
  dentist?: Dentist;
  allTreatments: { slug: string; name: string }[];
  action: (formData: FormData) => void;
}) {
  return (
    <form action={action} className="space-y-6">
      <PhotoField
        currentUrl={dentist?.photoUrl}
        initials={(dentist?.name ?? "")
          .replace(/^Dr\.?\s+/i, "")
          .split(" ")
          .slice(0, 2)
          .map((part) => part[0])
          .join("")}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Name
          </label>
          <input id="name" name="name" required defaultValue={dentist?.name} className={inputClass} />
        </div>
        <div>
          <label htmlFor="slug" className={labelClass}>
            Page address (optional)
          </label>
          <input
            id="slug"
            name="slug"
            defaultValue={dentist?.slug}
            placeholder="made from the name"
            className={inputClass}
          />
          <p className={hintClass}>
            The end of the profile link, e.g. /our-team/dr-jane-murphy. Leave blank for a new
            person; changing it later breaks links already shared.
          </p>
        </div>
        <div>
          <label htmlFor="role" className={labelClass}>
            Role
          </label>
          <input
            id="role"
            name="role"
            required
            defaultValue={dentist?.role}
            placeholder="e.g. General Dentist, Dental Nurse, Hygienist"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="qualifications" className={labelClass}>
            Qualifications (optional)
          </label>
          <input
            id="qualifications"
            name="qualifications"
            placeholder="e.g. DDS MSc"
            defaultValue={dentist?.qualifications}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="summary" className={labelClass}>
          Short summary (card blurb)
        </label>
        <textarea
          id="summary"
          name="summary"
          rows={2}
          defaultValue={dentist?.summary}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="bio" className={labelClass}>
          Biography (one paragraph per line)
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={5}
          defaultValue={dentist?.bio.join("\n")}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="tags" className={labelClass}>
          Card tags (one per line)
        </label>
        <textarea
          id="tags"
          name="tags"
          rows={3}
          defaultValue={dentist?.tags.join("\n")}
          placeholder={"Implants\nOral surgery"}
          className={inputClass}
        />
        <p className="mt-1.5 text-xs text-ink-400">
          Short chips on the team card - one or two words each. The longer specialities below
          are for the profile page and are too long to sit in a pill.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="specialities" className={labelClass}>
            Specialities (one per line)
          </label>
          <textarea
            id="specialities"
            name="specialities"
            rows={4}
            defaultValue={dentist?.specialities.join("\n")}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="languages" className={labelClass}>
            Languages (one per line, optional)
          </label>
          <textarea
            id="languages"
            name="languages"
            rows={4}
            defaultValue={dentist?.languages.join("\n")}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <p className={labelClass}>Treatments led</p>
        <div className="mt-2 grid gap-2 rounded-xl border border-ink-200 p-4 sm:grid-cols-2">
          {allTreatments.map((treatment) => (
            <label key={treatment.slug} className="flex items-center gap-2 text-sm text-ink-700">
              <input
                type="checkbox"
                name="treatments"
                value={treatment.slug}
                defaultChecked={dentist?.treatments.includes(treatment.slug)}
              />
              {treatment.name}
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="registration" className={labelClass}>
            Dental Council registration (optional)
          </label>
          <input
            id="registration"
            name="registration"
            defaultValue={dentist?.registration ?? undefined}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="order" className={labelClass}>
            Position on the team page (lower shows first)
          </label>
          <input
            id="order"
            name="order"
            type="number"
            defaultValue={dentist?.order}
            placeholder="end of the list"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="seoTitle" className={labelClass}>
            Search title (optional)
          </label>
          <input
            id="seoTitle"
            name="seoTitle"
            defaultValue={dentist?.seoTitle}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="seoDescription" className={labelClass}>
            Search description (optional)
          </label>
          <input
            id="seoDescription"
            name="seoDescription"
            defaultValue={dentist?.seoDescription}
            className={inputClass}
          />
        </div>
      </div>

      <p className={hintClass}>
        Search title and description are what Google shows for this person&apos;s page. Left
        blank, they are written from the name, role and qualifications.
      </p>

      <button
        type="submit"
        className="rounded-full bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
      >
        {dentist ? "Save changes" : "Add to the team"}
      </button>
    </form>
  );
}
