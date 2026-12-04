"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { deleteUploadedPhoto, saveUploadedPhoto } from "@/lib/upload";

/** Splits a textarea's lines into a clean string array - the convention every
 * multi-line field (bio, specialities, languages) uses on this form. */
function lines(value: FormDataEntryValue | null): string[] {
  return String(value ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

/** "Dr. Mariam Al-Quzweeni" -> "dr-mariam-al-quzweeni". Accents are folded to plain letters. */
function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** The page address must be unique; if the name is already taken, add -2, -3 and so on. */
async function uniqueSlug(wanted: string, ownId?: string): Promise<string> {
  const base = wanted || "team-member";
  for (let n = 1; ; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const existing = await prisma.dentist.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === ownId) return candidate;
  }
}

/**
 * Only name and role are required. The page address and the search-engine title and
 * description are worked out from them when left blank, so adding a new team member does
 * not need anyone who knows what a slug is.
 */
async function readFields(formData: FormData, ownId?: string) {
  const photoFile = formData.get("photo");
  let photoUrl: string | undefined;
  if (photoFile instanceof File && photoFile.size > 0) {
    photoUrl = await saveUploadedPhoto(photoFile);
  }

  const name = text(formData, "name");
  const role = text(formData, "role");
  const qualifications = text(formData, "qualifications");
  const summary = text(formData, "summary");

  return {
    slug: await uniqueSlug(slugify(text(formData, "slug") || name), ownId),
    name,
    role,
    qualifications,
    summary,
    bio: lines(formData.get("bio")),
    specialities: lines(formData.get("specialities")),
    tags: lines(formData.get("tags")),
    treatments: formData.getAll("treatments").map(String),
    languages: lines(formData.get("languages")),
    registration: text(formData, "registration") || null,
    seoTitle: text(formData, "seoTitle") || `${name} | ${role}, Lucan | LDIC`,
    seoDescription:
      text(formData, "seoDescription") ||
      `${name}${qualifications ? ` (${qualifications})` : ""} - ${role} at Lucan Dental & Implantology Centre, Lucan Village, Co. Dublin.`,
    order: Number(formData.get("order") ?? 0) || 0,
    photoUrl,
    removePhoto: formData.get("removePhoto") === "on",
  };
}

export async function createDentist(formData: FormData): Promise<void> {
  await requireAdmin();
  const { removePhoto: _removePhoto, ...fields } = await readFields(formData);

  // A new person goes to the end of the team unless a position was typed in.
  const last = await prisma.dentist.findFirst({ orderBy: { order: "desc" } });
  const order = formData.get("order") ? fields.order : (last?.order ?? -1) + 1;

  await prisma.dentist.create({
    data: { ...fields, order, photoUrl: fields.photoUrl ?? null },
  });

  revalidateTag("dentists");
  redirect("/admin/dentists");
}

export async function updateDentist(id: string, formData: FormData): Promise<void> {
  await requireAdmin();
  const { removePhoto, photoUrl, ...fields } = await readFields(formData, id);
  const previous = await prisma.dentist.findUnique({ where: { id }, select: { photoUrl: true } });

  await prisma.dentist.update({
    where: { id },
    data: {
      ...fields,
      // A new upload replaces the photo; ticking "remove" clears it; otherwise it is kept.
      ...(photoUrl ? { photoUrl } : removePhoto ? { photoUrl: null } : {}),
    },
  });

  // The old file goes once the record no longer points at it.
  if (photoUrl || removePhoto) await deleteUploadedPhoto(previous?.photoUrl);

  revalidateTag("dentists");
  redirect("/admin/dentists");
}

export async function deleteDentist(id: string): Promise<void> {
  await requireAdmin();
  const removed = await prisma.dentist.delete({ where: { id } });
  await deleteUploadedPhoto(removed.photoUrl);
  revalidateTag("dentists");
  redirect("/admin/dentists");
}
