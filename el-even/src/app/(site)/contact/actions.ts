"use server";

import { clientIp, rateLimit } from "@/lib/auth";
import { appUrl, notifyStaff } from "@/lib/email";
import { isEmail, text, type FormState } from "@/lib/form";
import { createTicket } from "@/lib/tickets";

/** Stores the enquiry in the staff inbox (Staff → Requests → Enquiries) and alerts the team by email if configured. */
export async function sendEnquiry(_: FormState, form: FormData): Promise<FormState> {
  if (text(form, "website")) return { ok: "Thank you. Your message has been sent." }; // honeypot: bots only
  const name = text(form, "name", 120);
  const email = text(form, "email", 254).toLowerCase();
  const message = text(form, "message", 4000);
  if (name.length < 2) return { error: "Please tell us your name." };
  if (!isEmail(email)) return { error: "Please enter a valid email address so we can reply." };
  if (message.length < 10) return { error: "Please write a short message." };
  if (!(await rateLimit(`enquiry:${await clientIp()}`, 5, 60 * 60 * 1000))) {
    return { error: "You have sent several messages recently. Please email us directly instead." };
  }
  const ticket = await createTicket({
    kind: "enquiry",
    department: "front_desk",
    subject: text(form, "subject", 140) || "Website enquiry",
    body: message,
    bookingId: null,
    unitId: null,
    userId: null,
    contactName: name,
    contactEmail: email,
  });
  await notifyStaff(`New enquiry from ${name}`, `${message}\n\nReply to: ${email}\n${appUrl()}/staff/requests/${ticket.id}`);
  return { ok: "Thank you. Your message has reached the team and they will reply by email." };
}
