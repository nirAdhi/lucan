"use client";

import { useEffect, useState } from "react";

/**
 * Photo picker for a team member. Shows the portrait at the same 4:5 shape the public team
 * card uses, and previews a newly chosen file before saving, so whoever is uploading can
 * see how it will be cropped on the site.
 */
export function PhotoField({ currentUrl, initials }: { currentUrl?: string | null; initials: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const shown = preview ?? (remove ? null : currentUrl) ?? null;

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="aspect-[4/5] w-40 shrink-0 overflow-hidden rounded-2xl border border-ink-200 bg-brand-50">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className="h-full w-full object-cover object-top" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-3xl font-semibold text-brand-700">
            {initials || "?"}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <label htmlFor="photo" className="block text-sm font-semibold text-ink-700">
          Photo
        </label>
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="mt-2 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand-700 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-800"
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPreview(file ? URL.createObjectURL(file) : null);
            if (file) setRemove(false);
          }}
        />
        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs leading-relaxed text-ink-500">
          <li>Portrait shape, head and shoulders, on a plain white background like the rest of the team.</li>
          <li>The site shows it 4 wide by 5 tall and keeps the top of the picture, so leave a little space above the head.</li>
          <li>JPEG, PNG or WebP, up to 8MB. Around 800 x 1000 pixels is plenty.</li>
          <li>With no photo, the card shows the person&apos;s initials instead.</li>
        </ul>
        {currentUrl ? (
          <label className="mt-3 flex items-center gap-2 text-sm text-ink-700">
            <input
              type="checkbox"
              name="removePhoto"
              checked={remove}
              onChange={(event) => setRemove(event.target.checked)}
            />
            Remove the current photo
          </label>
        ) : null}
      </div>
    </div>
  );
}
