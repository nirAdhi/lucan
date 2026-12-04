import { redirect } from "next/navigation";
import { auth, passwordFingerprint } from "@/auth";

/**
 * Is there a signed-in admin whose session was issued under the CURRENT password?
 *
 * Middleware already turns away requests to /admin/* with no session cookie. This is the
 * second, stricter check, and the only one that can see the password fingerprint (the
 * middleware runs on the Edge runtime, without node:crypto): a session issued before the
 * password was changed carries the old fingerprint and is refused here.
 */
async function hasValidSession(): Promise<boolean> {
  const session = await auth();
  if (!session) return false;
  return (session as { pv?: unknown }).pv === passwordFingerprint();
}

/**
 * For Server Actions: every mutation calls this first. Throws, because an action reached
 * without a valid session is not a visitor who needs redirecting - it is a request that
 * should not have been possible.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await hasValidSession())) throw new Error("Not authenticated");
}

/** For admin pages and layouts: sends an expired or revoked session back to the login. */
export async function requireAdminPage(): Promise<void> {
  if (!(await hasValidSession())) redirect("/admin/login");
}
