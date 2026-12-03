"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { SETTING_KEYS, type SiteSettings } from "@/content/settings";

/**
 * Light normalisation only. The point is to stop the two mistakes that are easy to make
 * when pasting from the Google Ads UI, not to validate IDs the practice is better placed
 * to check against their own account.
 */
function clean(key: keyof SiteSettings, raw: FormDataEntryValue | null): string {
  const value = String(raw ?? "").trim();
  switch (key) {
    case "ga4MeasurementId":
    case "googleAdsConversionId":
      // Pasted with the surrounding quotes or a trailing slash from a snippet.
      return value.replace(/^['"]|['"]$/g, "").replace(/\/$/, "").toUpperCase();
    case "googleAdsConversionLabel":
      // Sometimes pasted as "AW-123/label" - keep only the label.
      return value.replace(/^AW-\d+\//i, "");
    case "whatsappNumber":
      // Keep a leading + and the digits; spaces and brackets are noise.
      return value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
    default:
      return value;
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
