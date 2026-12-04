import { NextResponse } from "next/server";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { bookingReasons } from "@/content/booking";
import { clientIp, createLimiter } from "@/lib/requestGuard";

/**
 * Appointment request intake (PRD s31, s35, s38).
 *
 * Phase 1 scope: this endpoint captures the enquiry, attaches its marketing attribution and
 * delivers it to the practice. It does NOT hold availability - Phase 3 (PRD s33) adds real
 * slots, and the same endpoint becomes the write path for the `appointments` table.
 *
 * Delivery is deliberately explicit. If no destination is configured the endpoint returns
 * 503 and the form tells the patient to phone, because an appointment request that is
 * silently discarded is worse than a form that admits it is not working.
 */

export const runtime = "nodejs";
/** Never cache a POST intake route. */
export const dynamic = "force-dynamic";

const MAX_FIELD = 2000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;

/**
 * Per-instance rate limit, keyed on the address the proxy reports (lib/requestGuard.ts -
 * not the first X-Forwarded-For value, which the caller chooses). Enough to stop a
 * form-spam script; a multi-instance deployment needs Redis (PRD s84 lists it) or the WAF
 * rules from PRD s71.
 */
const limiter = createLimiter({ windowMs: RATE_LIMIT_WINDOW_MS, max: RATE_LIMIT_MAX });

/** A real request is a few hundred bytes. Anything near this is not a patient. */
const MAX_BODY_BYTES = 16 * 1024;

/** The only attribution keys that are kept (lib/attribution.ts), each as a short string. */
const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "landing_page",
  "referrer",
  "captured_at",
] as const;

function cleanAttribution(value: unknown): Record<string, string> {
  if (typeof value !== "object" || value === null) return {};
  const source = value as Record<string, unknown>;
  const kept: Record<string, string> = {};
  for (const key of ATTRIBUTION_KEYS) {
    const entry = source[key];
    if (typeof entry === "string" && entry.trim()) kept[key] = entry.trim().slice(0, 300);
  }
  return kept;
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, MAX_FIELD) : "";
}

/** Deliberately permissive: Irish numbers are written many ways and rejecting a real
 *  patient's number is a lost appointment. */
function looksLikePhone(value: string): boolean {
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export async function POST(request: Request) {
  if (limiter.hit(clientIp(request.headers))) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please phone the practice on (01) 628 1500." },
      { status: 429 },
    );
  }

  if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 415 });
  }
  // Checked twice: the declared length (cheap, before reading) and the real one.
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Request too large." }, { status: 413 });
  }

  let payload: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ ok: false, error: "Request too large." }, { status: 413 });
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("not an object");
    payload = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: a real patient never fills this in.
  if (str(payload.company).length > 0) {
    return NextResponse.json({ ok: true, spam: true });
  }

  const name = str(payload.name);
  const phone = str(payload.phone);
  const email = str(payload.email);
  const reason = str(payload.reason);
  const errors: Record<string, string> = {};

  if (name.length < 2) errors.name = "Please enter your name.";
  if (!looksLikePhone(phone)) errors.phone = "Please enter a phone number we can reach you on.";
  if (email.length > 0 && !looksLikeEmail(email)) errors.email = "Please check your email address.";
  if (!bookingReasons.some((option) => option.value === reason)) {
    errors.reason = "Please choose what the appointment is for.";
  }
  if (payload.consent !== true) {
    errors.consent = "Please confirm we can contact you about this request.";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const record = {
    receivedAt: new Date().toISOString(),
    name,
    phone,
    email,
    reason,
    treatment: str(payload.treatment),
    dentist: str(payload.dentist),
    preferredDate: str(payload.preferredDate),
    preferredTime: str(payload.preferredTime),
    isNewPatient: payload.isNewPatient === true,
    message: str(payload.message),
    consent: true,
    marketingConsent: payload.marketingConsent === true,
    // PRD s38: attribution travels with the enquiry.
    attribution: cleanAttribution(payload.attribution),
    userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? "",
  };

  const webhook = process.env.BOOKING_NOTIFY_WEBHOOK;
  const logFile = process.env.BOOKING_LOG_FILE;
  let delivered = false;

  if (webhook) {
    try {
      const response = await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(record),
      });
      delivered = response.ok;
      if (!delivered) {
        console.error("[booking] webhook rejected the request", response.status);
      }
    } catch (error) {
      console.error("[booking] webhook delivery failed", error);
    }
  }

  if (!delivered && logFile) {
    try {
      const target = path.resolve(process.cwd(), logFile);
      await mkdir(path.dirname(target), { recursive: true });
      await appendFile(target, `${JSON.stringify(record)}\n`, "utf8");
      delivered = true;
    } catch (error) {
      // A read-only or serverless filesystem is expected in production; the webhook is
      // the real delivery path there.
      console.error("[booking] could not write the local log file", error);
    }
  }

  if (!delivered) {
    console.error("[booking] NO DELIVERY DESTINATION CONFIGURED - request not stored", {
      reason: record.reason,
      receivedAt: record.receivedAt,
    });
    return NextResponse.json(
      {
        ok: false,
        error:
          "We could not submit your request. Please phone the practice on (01) 628 1500 and we will book you in.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true });
}
