"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { tickets } from "@/db/schema";
import { i18nFor } from "@/i18n";
import { HOUSE_LOCALE } from "@/i18n/config";
import { tError } from "@/i18n/errors";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { getCurrentUser, rateLimit, type SessionUser } from "@/lib/auth";
import { getBookingByRef, setBookingStatus } from "@/lib/bookings";
import { appUrl, notifyStaff } from "@/lib/email";
import { text, type FormState } from "@/lib/form";
import { createCheckout } from "@/lib/payments";
import { addTicketMessage, createTicket, SERVICE_CATEGORIES, setTicketStatus } from "@/lib/tickets";

/* What the guest reads comes from their own language; what the code writes into a
   request, the activity log or an alert is for the team, in the house language. */
const house = () => i18nFor(HOUSE_LOCALE).m;

/** Every guest action starts here: the signed-in guest and a booking that is theirs. */
async function ownBooking(form: FormData): Promise<{ user: SessionUser; detail: NonNullable<Awaited<ReturnType<typeof getBookingByRef>>> } | { error: string }> {
  const { m } = await getI18n();
  const user = await getCurrentUser();
  if (!user) return { error: m.auth.actions.signInAgain };
  const detail = await getBookingByRef(text(form, "ref", 20));
  if (!detail || detail.booking.userId !== user.id) return { error: m.errors.booking_not_found };
  return { user, detail };
}

export async function payBooking(_: FormState, form: FormData): Promise<FormState> {
  const own = await ownBooking(form);
  if ("error" in own) return own;
  const { m, f } = await getI18n();
  let url: string;
  try {
    const checkout = await createCheckout(own.detail.booking, own.detail.unitName);
    if (!checkout.ok) return { error: tError(m.errors, checkout.error, f) };
    url = checkout.url;
  } catch (e) {
    console.error("Could not open Stripe checkout", e);
    return { error: m.account.actions.payUnavailable };
  }
  redirect(url);
}

export async function cancelBooking(_: FormState, form: FormData): Promise<FormState> {
  const own = await ownBooking(form);
  if ("error" in own) return own;
  const { locale, m, f } = await getI18n();
  const t = m.account.actions;
  const stored = house().account.stored;
  const { user, detail } = own;
  const { booking } = detail;

  // Unpaid bookings can be released by the guest. Once money has been paid, the team handles it.
  const hasMoney = detail.payments.some((p) => p.status !== "failed");
  if (!hasMoney && (booking.status === "pending" || booking.status === "confirmed")) {
    const result = await setBookingStatus(booking.id, "cancelled", { id: user.id, name: fmt(stored.guestActor, { name: user.name }) });
    if (!result.ok) return { error: tError(m.errors, result.error, f) };
    revalidatePath(`/account/bookings/${booking.ref}`);
    return { ok: t.cancelled };
  }
  if (booking.status !== "confirmed" && booking.status !== "pending") return { error: t.cannotCancel };

  const ticket = await createTicket({
    kind: "service",
    department: "front_desk",
    urgent: true,
    subject: fmt(stored.cancellationSubject, { ref: booking.ref }),
    body: text(form, "reason", 1500) || stored.cancellationBody,
    bookingId: booking.id,
    unitId: booking.unitId,
    userId: user.id,
    contactName: user.name,
    contactEmail: user.email,
    locale,
  });
  await notifyStaff(fmt(house().emails.team.cancellationRequest, { ref: booking.ref }), `${appUrl()}/staff/requests/${ticket.id}`);
  revalidatePath(`/account/bookings/${booking.ref}`);
  return { ok: t.cancellationSent };
}

export async function createRequest(_: FormState, form: FormData): Promise<FormState> {
  const own = await ownBooking(form);
  if ("error" in own) return own;
  const { locale, m } = await getI18n();
  const t = m.account.actions;
  const team = house();
  const { user, detail } = own;
  if (!["confirmed", "checked_in"].includes(detail.booking.status)) return { error: t.confirmedOnly };
  const category = SERVICE_CATEGORIES.find((c) => c.value === text(form, "category", 30));
  const details = text(form, "details", 2000);
  const when = text(form, "when", 80);
  if (!category) return { error: t.chooseCategory };
  if (details.length < 3) return { error: t.describe };
  if (!(await rateLimit(`ticket:${user.id}`, 20, 60 * 60 * 1000))) return { error: t.tooManyRequests };

  const label = team.common.ticket.categories[category.value].label;
  const ticket = await createTicket({
    kind: "service",
    department: category.department,
    subject: label,
    body: when ? `${details}\n\n${fmt(team.account.stored.when, { when })}` : details,
    bookingId: detail.booking.id,
    unitId: detail.booking.unitId,
    userId: user.id,
    contactName: user.name,
    contactEmail: user.email,
    locale,
  });
  await notifyStaff(fmt(team.emails.team.newRequest, { number: ticket.number, category: label }), `${detail.unitName} · ${user.name}\n${details}\n${appUrl()}/staff/requests/${ticket.id}`);
  revalidatePath(`/account/bookings/${detail.booking.ref}`);
  return { ok: fmt(t.requestSent, { number: ticket.number }) };
}

export async function createComplaint(_: FormState, form: FormData): Promise<FormState> {
  const own = await ownBooking(form);
  if ("error" in own) return own;
  const { locale, m } = await getI18n();
  const t = m.account.actions;
  const { user, detail } = own;
  const subject = text(form, "subject", 140);
  const body = text(form, "body", 4000);
  if (subject.length < 3 || body.length < 10) return { error: t.complaintIncomplete };
  if (!(await rateLimit(`ticket:${user.id}`, 20, 60 * 60 * 1000))) return { error: t.tooManyMessages };

  const ticket = await createTicket({
    kind: "complaint",
    department: "front_desk",
    urgent: detail.booking.status === "checked_in",
    subject,
    body,
    bookingId: detail.booking.id,
    unitId: detail.booking.unitId,
    userId: user.id,
    contactName: user.name,
    contactEmail: user.email,
    locale,
  });
  await notifyStaff(fmt(house().emails.team.complaint, { number: ticket.number, subject }), `${detail.unitName} · ${user.name} · ${detail.booking.ref}\n${body}\n${appUrl()}/staff/requests/${ticket.id}`);
  revalidatePath(`/account/bookings/${detail.booking.ref}`);
  return { ok: fmt(t.complaintSent, { number: ticket.number }) };
}

export async function replyToTicket(_: FormState, form: FormData): Promise<FormState> {
  const { m } = await getI18n();
  const t = m.account.actions;
  const user = await getCurrentUser();
  if (!user) return { error: m.auth.actions.signInAgain };
  const body = text(form, "body", 4000);
  if (body.length < 2) return { error: t.writeMessage };
  const [ticket] = await db
    .select()
    .from(tickets)
    .where(and(eq(tickets.id, text(form, "ticket", 60)), eq(tickets.userId, user.id)))
    .limit(1);
  if (!ticket) return { error: t.requestNotFound };
  await addTicketMessage({ ticketId: ticket.id, authorId: user.id, authorName: user.name, fromStaff: false, body });
  if (ticket.status === "done" || ticket.status === "closed") await setTicketStatus(ticket.id, "open"); // a reply reopens it
  await notifyStaff(fmt(house().emails.team.guestReply, { number: ticket.number }), `${body}\n${appUrl()}/staff/requests/${ticket.id}`);
  revalidatePath(`/account/requests/${ticket.id}`);
  return { ok: t.sent };
}
