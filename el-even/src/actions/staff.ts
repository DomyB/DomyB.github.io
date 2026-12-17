"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  blocks,
  bookings,
  BOOKING_STATUSES,
  HOUSEKEEPING_STATUSES,
  PAYMENT_METHODS,
  tickets,
  TICKET_STATUSES,
  units,
  users,
  type BookingStatus,
  type HousekeepingStatus,
  type PaymentMethod,
  type Role,
  type TicketStatus,
} from "@/db/schema";
import { i18nFor } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { tError } from "@/i18n/errors";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { logActivity } from "@/lib/audit";
import { destroyAllSessions, requireStaff, type SessionUser } from "@/lib/auth";
import { createBooking, recordManualPayment, setBookingStatus } from "@/lib/bookings";
import { isIsoDate, parseMoneyToCents } from "@/lib/dates";
import { appUrl, sendEmail } from "@/lib/email";
import { int, isEmail, text, type FormState } from "@/lib/form";
import { hashPassword, newId, passwordProblem } from "@/lib/password";
import { refundStripePayment } from "@/lib/payments";
import { canSeeTicket, STAFF_ROLES } from "@/lib/permissions";
import { getSettings, saveSettings } from "@/lib/settings";
import { addTicketMessage, createTicket, setTicketStatus } from "@/lib/tickets";
import { localSubject } from "@/i18n/stored";

/* Every action re-checks the caller's role on the server. Hiding a button is never the control. */

const actor = (u: SessionUser) => ({ id: u.id, name: u.name });

/* ------------------------------------------------------------ Reservations */

export async function changeBookingStatus(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("reservations");
  const { m, f } = await getI18n();
  const t = m.staff.actions;
  const next = text(form, "next", 20) as BookingStatus;
  if (!BOOKING_STATUSES.includes(next)) return { error: t.unknownStatus };
  const result = await setBookingStatus(text(form, "booking", 60), next, actor(user));
  if (!result.ok) return { error: tError(m.errors, result.error, f) };
  revalidatePath("/staff", "layout");
  return { ok: t.updated };
}

export async function recordPayment(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("payments");
  const { m, f } = await getI18n();
  const t = m.staff.actions;
  const method = text(form, "method", 20) as PaymentMethod;
  if (!PAYMENT_METHODS.includes(method) || method === "stripe") return { error: t.chooseMethod };
  const cents = parseMoneyToCents(text(form, "amount", 20));
  if (!cents) return { error: t.enterAmount };
  const result = await recordManualPayment(text(form, "booking", 60), { amountCents: cents, method, note: text(form, "note", 300) || null }, actor(user));
  if (!result.ok) return { error: tError(m.errors, result.error, f) };
  revalidatePath("/staff", "layout");
  return { ok: t.paymentRecorded };
}

export async function refundPayment(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("refunds");
  const { m, f } = await getI18n();
  const t = m.staff.actions;
  const cents = parseMoneyToCents(text(form, "amount", 20));
  if (!cents) return { error: t.enterRefundAmount };
  const kind = text(form, "kind", 10);
  const result =
    kind === "stripe"
      ? await refundStripePayment(text(form, "payment", 60), cents, actor(user))
      : await recordManualPayment(
          text(form, "booking", 60),
          { amountCents: -cents, method: (PAYMENT_METHODS.includes(text(form, "method", 20) as PaymentMethod) ? text(form, "method", 20) : "other") as Exclude<PaymentMethod, "stripe">, note: text(form, "note", 300) || t.refundNote },
          actor(user),
        );
  if (!result.ok) return { error: tError(m.errors, result.error, f) };
  revalidatePath("/staff", "layout");
  return { ok: kind === "stripe" ? t.refundSent : t.refundRecorded };
}

export async function saveStaffNote(_: FormState, form: FormData): Promise<FormState> {
  await requireStaff("reservations");
  const { m } = await getI18n();
  await db.update(bookings).set({ staffNote: text(form, "note", 3000) || null }).where(eq(bookings.id, text(form, "booking", 60)));
  revalidatePath("/staff/reservations", "layout");
  return { ok: m.staff.actions.noteSaved };
}

/** A booking taken by phone or email. Confirmed straight away; payment is recorded separately. */
export async function createStaffBooking(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("reservations");
  const { locale, m, f } = await getI18n();
  const t = m.staff.actions;
  const guestName = text(form, "name", 120);
  const guestEmail = text(form, "email", 254).toLowerCase();
  if (guestName.length < 2) return { error: t.guestNameRequired };
  if (!isEmail(guestEmail)) return { error: t.guestEmailRequired };
  // The language the guest is written to in; the team's own language when none is chosen.
  const guestLocale = text(form, "locale", 5);
  const result = await createBooking({
    unitId: text(form, "unit", 80),
    // Not attached to a guest account: email addresses are not verified at sign-up,
    // so matching by email could show this booking to whoever registered that address.
    userId: null,
    checkIn: text(form, "in", 10),
    checkOut: text(form, "out", 10),
    adults: int(form, "adults", 0),
    children: int(form, "children", 0),
    guestName,
    guestEmail,
    guestPhone: text(form, "phone", 40) || null,
    guestNote: null,
    locale: isLocale(guestLocale) ? guestLocale : locale,
    paymentChoice: "arrange",
    source: "staff",
    confirmNow: true,
  });
  if (!result.ok) return { error: tError(m.errors, result.error, f) };
  await logActivity(actor(user), "booking.created_by_staff", "booking", result.booking.ref);
  redirect(`/staff/reservations/${result.booking.ref}`);
}

/* ------------------------------------------------- Requests and complaints */

export async function updateTicket(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("tickets");
  const { m } = await getI18n();
  const t = m.staff.actions;
  const [ticket] = await db.select().from(tickets).where(eq(tickets.id, text(form, "ticket", 60))).limit(1);
  if (!ticket || !canSeeTicket(user.role, ticket)) return { error: t.requestNotFound };

  const intent = text(form, "intent", 20);
  if (intent === "status") {
    const status = text(form, "status", 20) as TicketStatus;
    if (!TICKET_STATUSES.includes(status)) return { error: t.unknownStatus };
    await setTicketStatus(ticket.id, status);
    if (status === "in_progress" && !ticket.assignedTo) await db.update(tickets).set({ assignedTo: user.id }).where(eq(tickets.id, ticket.id));
    await logActivity(actor(user), `ticket.${status}`, "ticket", String(ticket.number));
  } else if (intent === "reply" || intent === "note") {
    const body = text(form, "body", 4000);
    if (body.length < 2) return { error: t.writeFirst };
    const internal = intent === "note";
    await addTicketMessage({ ticketId: ticket.id, authorId: user.id, authorName: user.name, fromStaff: true, internal, body });
    if (!internal) {
      if (ticket.status === "open") await setTicketStatus(ticket.id, "in_progress");
      if (ticket.contactEmail) {
        // Written in the language of the person who wrote, whatever language the team works in.
        const guest = i18nFor(isLocale(ticket.locale) ? ticket.locale : "en").m;
        const e = guest.emails;
        const greeting = fmt(e.greeting, { name: ticket.contactName });
        // Enquiries have no account to read the reply in, so the email carries the text itself.
        const withAccount = Boolean(ticket.userId);
        await sendEmail({
          to: ticket.contactEmail,
          subject: fmt(e.ticketReply.subject, { subject: localSubject(ticket.subject, guest) }),
          text: withAccount
            ? [greeting, e.ticketReply.lead, body, `${e.ticketReply.link} ${appUrl()}/account/requests/${ticket.id}`, e.signature].join("\n\n")
            : [greeting, body, `${user.name.split(" ")[0]}, ${e.signature}`].join("\n\n"),
        });
      }
    }
  } else {
    return { error: t.unknownAction };
  }
  revalidatePath("/staff/requests", "layout");
  return { ok: intent === "reply" ? t.replySent : intent === "note" ? t.noteAdded : t.updated };
}

/* ------------------------------------------------------------ Housekeeping */

export async function updateHousekeeping(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("housekeeping");
  const { m } = await getI18n();
  const t = m.staff.actions;
  const status = text(form, "status", 20) as HousekeepingStatus;
  if (!HOUSEKEEPING_STATUSES.includes(status)) return { error: t.unknownStatus };
  const unitId = text(form, "unit", 80);
  const updated = await db
    .update(units)
    .set({ housekeeping: status, housekeepingNote: text(form, "note", 300) || null, housekeepingAt: Date.now(), housekeepingBy: user.name })
    .where(eq(units.id, unitId))
    .returning({ id: units.id });
  if (!updated.length) return { error: t.roomNotFound };
  await logActivity(actor(user), `housekeeping.${status}`, "unit", unitId);
  revalidatePath("/staff/housekeeping");
  return { ok: t.saved };
}

export async function reportIssue(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("housekeeping");
  const { locale, m } = await getI18n();
  const t = m.staff.actions;
  const unitId = text(form, "unit", 80);
  const details = text(form, "details", 2000);
  if (details.length < 5) return { error: t.describeProblem };
  const [unit] = await db.select().from(units).where(eq(units.id, unitId)).limit(1);
  if (!unit) return { error: t.roomNotFound };
  const ticket = await createTicket({
    kind: "service",
    department: "maintenance",
    urgent: form.get("urgent") === "on",
    // Stored as written, in the language of the person reporting.
    subject: fmt(t.reportSubject, { room: unit.name }),
    body: details,
    bookingId: null,
    unitId,
    userId: null,
    contactName: user.name,
    contactEmail: null,
    locale,
  });
  await logActivity(actor(user), "ticket.created", "ticket", String(ticket.number), unit.name);
  revalidatePath("/staff", "layout");
  return { ok: fmt(t.reported, { number: ticket.number }) };
}

/* ------------------------------------------------------------ Rooms, rates */

export async function updateUnit(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("units");
  const { m } = await getI18n();
  const t = m.staff.actions;
  const unitId = text(form, "unit", 80);
  const rateText = text(form, "rate", 20);
  const rate = rateText ? parseMoneyToCents(rateText) : null;
  if (rateText && !rate) return { error: t.rateInvalid };
  const minNights = int(form, "minNights", 1);
  const maxGuests = int(form, "maxGuests", 2);
  if (minNights < 1 || minNights > 30) return { error: t.minNightsRange };
  if (maxGuests < 1 || maxGuests > 20) return { error: t.guestsRange };
  const bookable = form.get("bookable") === "on";
  if (bookable && !rate) return { error: t.rateFirst };
  await db.update(units).set({ nightlyRateCents: rate, minNights, maxGuests, bookable }).where(eq(units.id, unitId));
  await logActivity(actor(user), "unit.updated", "unit", unitId, `rate ${rateText || "none"}, min ${minNights}, guests ${maxGuests}, ${bookable ? "bookable" : "closed"}`);
  revalidatePath("/", "layout");
  return { ok: t.saved };
}

export async function addBlock(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("units");
  const { m } = await getI18n();
  const t = m.staff.actions;
  const startDate = text(form, "start", 10);
  const endDate = text(form, "end", 10);
  if (!isIsoDate(startDate) || !isIsoDate(endDate) || endDate <= startDate) return { error: t.closedDatesInvalid };
  const unitId = text(form, "unit", 80);
  await db.insert(blocks).values({ id: newId(), unitId, startDate, endDate, reason: text(form, "reason", 200) || null });
  await logActivity(actor(user), "unit.closed_dates", "unit", unitId, `${startDate} to ${endDate}`);
  revalidatePath("/staff/units");
  return { ok: t.datesClosed };
}

export async function removeBlock(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("units");
  const { m } = await getI18n();
  const removed = await db.delete(blocks).where(eq(blocks.id, text(form, "block", 60))).returning();
  if (removed.length) await logActivity(actor(user), "unit.reopened_dates", "unit", removed[0].unitId, `${removed[0].startDate} to ${removed[0].endDate}`);
  revalidatePath("/staff/units");
  return { ok: m.staff.actions.datesReopened };
}

/* -------------------------------------------------------------------- Team */

function staffRole(value: string): Exclude<Role, "guest"> | null {
  return STAFF_ROLES.includes(value as Role) ? (value as Exclude<Role, "guest">) : null;
}

export async function createStaff(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("team");
  const { m, f } = await getI18n();
  const t = m.staff.actions;
  const name = text(form, "name", 120);
  const email = text(form, "email", 254).toLowerCase();
  const role = staffRole(text(form, "role", 20));
  const password = String(form.get("password") ?? "");
  if (name.length < 2 || !isEmail(email) || !role) return { error: t.memberFields };
  const problem = passwordProblem(password);
  if (problem) return { error: tError(m.errors, problem, f) };
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return { error: t.accountExists };
  await db.insert(users).values({ id: newId(), name, email, role, passwordHash: await hashPassword(password) });
  await logActivity(actor(user), "team.created", "user", email, role);
  revalidatePath("/staff/team");
  return { ok: fmt(t.memberCreated, { name }) };
}

export async function updateStaff(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("team");
  const { m } = await getI18n();
  const t = m.staff.actions;
  const id = text(form, "user", 60);
  const role = staffRole(text(form, "role", 20));
  const active = form.get("active") === "on";
  if (!role) return { error: t.chooseRole };
  const [target] = await db.select().from(users).where(and(eq(users.id, id), ne(users.role, "guest"))).limit(1);
  if (!target) return { error: t.memberNotFound };
  if (target.id === user.id && (role !== "owner" || !active)) return { error: t.ownOwnerAccess };
  if (target.role === "owner" && (role !== "owner" || !active)) {
    const owners = await db.select({ id: users.id }).from(users).where(and(eq(users.role, "owner"), eq(users.active, true)));
    if (owners.length <= 1) return { error: t.lastOwner };
  }
  await db.update(users).set({ role, active }).where(eq(users.id, id));
  // A change of access takes effect immediately: the person signs in again with the new role.
  if (role !== target.role || !active) await destroyAllSessions(id);
  await logActivity(actor(user), "team.updated", "user", target.email, `${role}, ${active ? "active" : "deactivated"}`);
  revalidatePath("/staff/team");
  return { ok: t.saved };
}

export async function resetStaffPassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("team");
  const { m, f } = await getI18n();
  const t = m.staff.actions;
  const password = String(form.get("password") ?? "");
  const problem = passwordProblem(password);
  if (problem) return { error: tError(m.errors, problem, f) };
  const [target] = await db.select().from(users).where(and(eq(users.id, text(form, "user", 60)), ne(users.role, "guest"))).limit(1);
  if (!target) return { error: t.memberNotFound };
  await db.update(users).set({ passwordHash: await hashPassword(password) }).where(eq(users.id, target.id));
  if (target.id !== user.id) await destroyAllSessions(target.id);
  await logActivity(actor(user), "team.password_reset", "user", target.email);
  return { ok: t.passwordChanged };
}

/* ---------------------------------------------------------------- Settings */

export async function saveSettingsAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireStaff("settings");
  const { m } = await getI18n();
  const t = m.staff.actions;
  const current = await getSettings();
  const iban = text(form, "iban", 42).replace(/\s+/g, "").toUpperCase();
  const bankEnabled = form.get("bankEnabled") === "on";
  if (iban && !/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return { error: t.ibanInvalid };
  if (bankEnabled && (!iban || !text(form, "accountHolder", 120))) return { error: t.bankDetailsNeeded };
  const time = (name: string) => {
    const v = text(form, name, 5);
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null;
  };
  const notifyEmail = text(form, "notifyEmail", 254).toLowerCase();
  if (notifyEmail && !isEmail(notifyEmail)) return { error: t.alertEmailInvalid };
  await saveSettings({
    ...current,
    payments: {
      bankTransfer: { enabled: bankEnabled, accountHolder: text(form, "accountHolder", 120), iban, bic: text(form, "bic", 11).toUpperCase() },
      onArrival: { enabled: form.get("onArrivalEnabled") === "on" },
    },
    stay: { checkInFrom: time("checkInFrom"), checkOutBy: time("checkOutBy") },
    notifyEmail,
  });
  await logActivity(actor(user), "settings.updated", "settings");
  revalidatePath("/", "layout");
  return { ok: t.settingsSaved };
}
