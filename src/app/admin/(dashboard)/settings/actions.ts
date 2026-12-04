"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { SETTING_KEYS, type SiteSettings } from "@/content/settings";

/**
 * Normalise, then validate. These values end up in places where a stray character is a
 * security problem, not a typo: the tracking IDs go into a script on every public page,
 * and the social links become links every visitor can click. So each one must match the
 * exact shape of the real thing, and anything else is saved as blank (which switches that
 * feature off) rather than stored as typed.
 */
const SOCIAL_HOSTS: Partial<Record<keyof SiteSettings, string[]>> = {
  facebookUrl: ["facebook.com", "www.facebook.com", "m.facebook.com", "fb.com"],
  instagramUrl: ["instagram.com", "www.instagram.com"],
};

function socialUrl(value: string, hosts: string[]): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !hosts.includes(url.hostname.toLowerCase())) return "";
    return url.toString().slice(0, 300);
  } catch {
    return "";
  }
}

function clean(key: keyof SiteSettings, raw: FormDataEntryValue | null): string {
  const value = String(raw ?? "").trim().slice(0, 400);
  switch (key) {
    case "ga4MeasurementId": {
      // Pasted with the surrounding quotes or a trailing slash from a snippet.
      const id = value.replace(/^['"]|['"]$/g, "").replace(/\/$/, "").toUpperCase();
      return /^G-[A-Z0-9]{4,20}$/.test(id) ? id : "";
    }
    case "googleAdsConversionId": {
      const id = value.replace(/^['"]|['"]$/g, "").replace(/\/$/, "").toUpperCase();
      return /^AW-\d{6,15}$/.test(id) ? id : "";
    }
    case "googleAdsConversionLabel": {
      // Sometimes pasted as "AW-123/label" - keep only the label.
      const label = value.replace(/^AW-\d+\//i, "");
      return /^[A-Za-z0-9_-]{1,64}$/.test(label) ? label : "";
    }
    case "whatsappNumber": {
      // Keep a leading + and the digits; spaces and brackets are noise.
      const number = value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
      return /^\+?\d{7,15}$/.test(number) ? number : "";
    }
    case "facebookUrl":
    case "instagramUrl":
      return socialUrl(value, SOCIAL_HOSTS[key] ?? []);
    case "googlePlaceId":
      return /^[A-Za-z0-9_-]{10,200}$/.test(value) ? value : "";
    case "googleRatingValue": {
      const rating = Number(value.replace(",", "."));
      return rating >= 1 && rating <= 5 ? rating.toFixed(1) : "";
    }
    case "googleRatingCount": {
      const count = Number(value.replace(/[^\d]/g, ""));
      return Number.isInteger(count) && count >= 1 && count < 1_000_000 ? String(count) : "";
    }
    default:
      return "";
  }
}

export async function saveSettings(formData: FormData): Promise<void> {
  await requireAdmin();

  await prisma.$transaction(
    SETTING_KEYS.map((key) => {
      const value = clean(key, formData.get(key));
      return prisma.siteSetting.upsert({
        where: { key },
        create: { key, value },
        update: { value },
      });
    }),
  );

  revalidateTag("settings");
  redirect("/admin/settings?saved=1");
}
