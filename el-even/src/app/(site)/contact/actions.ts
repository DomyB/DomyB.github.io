"use server";

import { i18nFor } from "@/i18n";
import { HOUSE_LOCALE } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { clientIp, rateLimit } from "@/lib/auth";
import { appUrl, notifyStaff } from "@/lib/email";
import { isEmail, text, type FormState } from "@/lib/form";
import { createTicket } from "@/lib/tickets";

/** Stores the enquiry in the staff inbox (Staff → Requests → Enquiries) and alerts the team by email if configured. */
export async function sendEnquiry(_: FormState, form: FormData): Promise<FormState> {
  const { locale, m } = await getI18n();
  const t = m.legal.contact.result;
  if (text(form, "website")) return { ok: t.sent }; // honeypot: bots only
  const name = text(form, "name", 120);
  const email = text(form, "email", 254).toLowerCase();
  const message = text(form, "message", 4000);
  if (name.length < 2) return { error: t.nameMissing };
  if (!isEmail(email)) return { error: t.emailInvalid };
  if (message.length < 10) return { error: t.messageTooShort };
  if (!(await rateLimit(`enquiry:${await clientIp()}`, 5, 60 * 60 * 1000))) {
    return { error: t.tooMany };
  }
  // Read by the team: what the code writes is in the house language.
  const house = i18nFor(HOUSE_LOCALE).m;
  const ticket = await createTicket({
    kind: "enquiry",
    department: "front_desk",
    subject: text(form, "subject", 140) || house.legal.contact.defaultSubject,
    body: message,
    bookingId: null,
    unitId: null,
    userId: null,
    contactName: name,
    contactEmail: email,
    locale,
  });
  const team = house.emails.team;
  await notifyStaff(fmt(team.enquiry, { name }), `${message}\n\n${fmt(team.replyTo, { email })}\n${appUrl()}/staff/requests/${ticket.id}`);
  return { ok: t.received };
}
