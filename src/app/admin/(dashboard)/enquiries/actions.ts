"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "./status";

/**
 * Mark an enquiry as new / contacted / booked / closed. The status is checked against the
 * fixed list here, not trusted from the form: a Server Action is a public endpoint.
 */
export async function setEnquiryStatus(id: string, status: EnquiryStatus): Promise<void> {
  await requireAdmin();
  if (!ENQUIRY_STATUSES.includes(status)) throw new Error("Unknown status");
  await prisma.enquiry.update({ where: { id }, data: { status } });
  revalidatePath("/admin/enquiries");
}

/** Permanently removes the enquiry and the contact details in it. */
export async function deleteEnquiry(id: string): Promise<void> {
  await requireAdmin();
  await prisma.enquiry.delete({ where: { id } });
  revalidatePath("/admin/enquiries");
}
