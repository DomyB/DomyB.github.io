"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { tickets } from "@/db/schema";
import { getCurrentUser, rateLimit, type SessionUser } from "@/lib/auth";
import { getBookingByRef, setBookingStatus } from "@/lib/bookings";
import { appUrl, notifyStaff } from "@/lib/email";
import { text, type FormState } from "@/lib/form";
import { createCheckout } from "@/lib/payments";
import { addTicketMessage, createTicket, SERVICE_CATEGORIES, setTicketStatus } from "@/lib/tickets";

/** Every guest action starts here: the signed-in guest and a booking that is theirs. */
async function ownBooking(form: FormData): Promise<{ user: SessionUser; detail: NonNullable<Awaited<ReturnType<typeof getBookingByRef>>> } | { error: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const detail = await getBookingByRef(text(form, "ref", 20));
  if (!detail || detail.booking.userId !== user.id) return { error: "Booking not found." };
  return { user, detail };
}

export async function payBooking(_: FormState, form: FormData): Promise<FormState> {
  const own = await ownBooking(form);
  if ("error" in own) return own;
  let url: string;
  try {
    const checkout = await createCheckout(own.detail.booking, own.detail.unitName);
    if (!checkout.ok) return { error: checkout.message };
    url = checkout.url;
  } catch (e) {
    console.error("Could not open Stripe checkout", e);
    return { error: "The payment page could not be opened just now. Please try again in a moment or contact us." };
  }
  redirect(url);
}

export async function cancelBooking(_: FormState, form: FormData): Promise<FormState> {
  const own = await ownBooking(form);
  if ("error" in own) return own;
  const { user, detail } = own;
  const { booking } = detail;

  // Unpaid bookings can be released by the guest. Once money has been paid, the team handles it.
  const hasMoney = detail.payments.some((p) => p.status !== "failed");
  if (!hasMoney && (booking.status === "pending" || booking.status === "confirmed")) {
    const result = await setBookingStatus(booking.id, "cancelled", { id: user.id, name: `${user.name} (guest)` });
    if (!result.ok) return { error: result.message };
    revalidatePath(`/account/bookings/${booking.ref}`);
    return { ok: "Your booking has been cancelled." };
  }
  if (booking.status !== "confirmed" && booking.status !== "pending") return { error: "This booking can no longer be cancelled online. Please contact the team." };

  const ticket = await createTicket({
    kind: "service",
    department: "front_desk",
    urgent: true,
    subject: `Cancellation request for ${booking.ref}`,
    body: text(form, "reason", 1500) || "The guest asked to cancel this paid booking.",
    bookingId: booking.id,
    unitId: booking.unitId,
    userId: user.id,
    contactName: user.name,
    contactEmail: user.email,
  });
  await notifyStaff(`Cancellation request: ${booking.ref}`, `${appUrl()}/staff/requests/${ticket.id}`);
  revalidatePath(`/account/bookings/${booking.ref}`);
  return { ok: "Your cancellation request has been sent. The team will reply here and by email about the refund that applies." };
}

export async function createRequest(_: FormState, form: FormData): Promise<FormState> {
  const own = await ownBooking(form);
  if ("error" in own) return own;
  const { user, detail } = own;
  if (!["confirmed", "checked_in"].includes(detail.booking.status)) return { error: "Requests can be sent for confirmed bookings." };
  const category = SERVICE_CATEGORIES.find((c) => c.value === text(form, "category", 30));
  const details = text(form, "details", 2000);
  const when = text(form, "when", 80);
  if (!category) return { error: "Please choose what you need." };
  if (details.length < 3) return { error: "Please describe what you need." };
  if (!(await rateLimit(`ticket:${user.id}`, 20, 60 * 60 * 1000))) return { error: "You have sent many requests in the last hour. Please contact the team directly." };

  const ticket = await createTicket({
    kind: "service",
    department: category.department,
    subject: category.label,
    body: when ? `${details}\n\nWhen: ${when}` : details,
    bookingId: detail.booking.id,
    unitId: detail.booking.unitId,
    userId: user.id,
    contactName: user.name,
    contactEmail: user.email,
  });
  await notifyStaff(`New request #${ticket.number}: ${category.label}`, `${detail.unitName} · ${user.name}\n${details}\n${appUrl()}/staff/requests/${ticket.id}`);
  revalidatePath(`/account/bookings/${detail.booking.ref}`);
  return { ok: `Sent to the team as request #${ticket.number}. You can follow it below.` };
}

export async function createComplaint(_: FormState, form: FormData): Promise<FormState> {
  const own = await ownBooking(form);
  if ("error" in own) return own;
  const { user, detail } = own;
  const subject = text(form, "subject", 140);
  const body = text(form, "body", 4000);
  if (subject.length < 3 || body.length < 10) return { error: "Please give a short title and tell us what happened." };
  if (!(await rateLimit(`ticket:${user.id}`, 20, 60 * 60 * 1000))) return { error: "You have sent many messages in the last hour. Please contact the team directly." };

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
  });
  await notifyStaff(`Complaint #${ticket.number}: ${subject}`, `${detail.unitName} · ${user.name} · ${detail.booking.ref}\n${body}\n${appUrl()}/staff/requests/${ticket.id}`);
  revalidatePath(`/account/bookings/${detail.booking.ref}`);
  return { ok: `Thank you for telling us. This has gone to the manager as #${ticket.number} and you will get a reply here.` };
}

export async function replyToTicket(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const body = text(form, "body", 4000);
  if (body.length < 2) return { error: "Please write a message." };
  const [ticket] = await db
    .select()
    .from(tickets)
    .where(and(eq(tickets.id, text(form, "ticket", 60)), eq(tickets.userId, user.id)))
    .limit(1);
  if (!ticket) return { error: "Request not found." };
  await addTicketMessage({ ticketId: ticket.id, authorId: user.id, authorName: user.name, fromStaff: false, body });
  if (ticket.status === "done" || ticket.status === "closed") await setTicketStatus(ticket.id, "open"); // a reply reopens it
  await notifyStaff(`Guest reply on #${ticket.number}`, `${body}\n${appUrl()}/staff/requests/${ticket.id}`);
  revalidatePath(`/account/requests/${ticket.id}`);
  return { ok: "Sent." };
}
