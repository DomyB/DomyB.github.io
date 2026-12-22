import { db } from "@/db";
import { outbox } from "@/db/schema";
import { newId } from "./password";
import { getSettings } from "./settings";

export function appUrl(): string {
  const explicit = process.env.APP_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

/** Sends a plain-text email through Resend when configured. Every message is
    also written to the outbox table, so nothing is lost if no provider is set
    up yet (status "not_configured") or delivery fails. Never throws. */
export async function sendEmail(message: { to: string; subject: string; text: string }): Promise<void> {
  let status: "sent" | "failed" | "not_configured" = "not_configured";
  let error: string | null = null;

  if (emailConfigured()) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [message.to], subject: message.subject, text: message.text }),
        signal: AbortSignal.timeout(8000),
      });
      status = res.ok ? "sent" : "failed";
      if (!res.ok) error = `HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`;
    } catch (e) {
      status = "failed";
      error = e instanceof Error ? e.message : String(e);
    }
  } else if (process.env.NODE_ENV !== "production") {
    console.info(`\n[email not configured] To: ${message.to}\nSubject: ${message.subject}\n${message.text}\n`);
  }

  try {
    await db.insert(outbox).values({ id: newId(), toEmail: message.to, subject: message.subject, body: message.text, status, error });
  } catch (e) {
    console.error("Could not write to the email outbox", e);
  }
}

/** Alert the property's team inbox, if the owner has set one. */
export async function notifyStaff(subject: string, text: string): Promise<void> {
  const { notifyEmail } = await getSettings();
  if (notifyEmail.trim()) await sendEmail({ to: notifyEmail.trim(), subject, text });
}
