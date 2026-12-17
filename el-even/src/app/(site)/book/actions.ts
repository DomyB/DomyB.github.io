"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { units, type PaymentChoice } from "@/db/schema";
import { findPublicUnit } from "@/content/units";
import { createGuestAccount } from "@/lib/accounts";
import { clientIp, createSession, getCurrentUser, rateLimit } from "@/lib/auth";
import { createBooking } from "@/lib/bookings";
import { int, isEmail, text, type FormState } from "@/lib/form";
import { createCheckout } from "@/lib/payments";
import { isStaff } from "@/lib/permissions";
import { getSettings, paymentOptions } from "@/lib/settings";
import { composeNote } from "./options";

export async function submitBooking(_: FormState, form: FormData): Promise<FormState> {
  const unitId = text(form, "unit", 80);
  if (!findPublicUnit(unitId)) return { error: "That room is not available to book." };
  if (form.get("privacy") !== "on") return { error: "Please confirm you have read the privacy notice." };
  if (!(await rateLimit(`book:${await clientIp()}`, 10, 60 * 60 * 1000))) return { error: "Too many booking attempts. Please try again later or email us." };

  // Only offer what the property has actually set up; never trust the posted value alone.
  const options = paymentOptions(await getSettings());
  const posted = text(form, "payment", 20);
  const paymentChoice: PaymentChoice = options.length === 0 ? "arrange" : (options.find((o) => o.choice === posted)?.choice ?? "arrange");
  if (options.length > 0 && paymentChoice === "arrange") return { error: "Please choose how you would like to pay." };

  let user = await getCurrentUser();
  if (user && isStaff(user.role)) return { error: "Staff accounts create bookings from the back office: Staff → Reservations → New." };

  const name = user ? user.name : text(form, "name", 120);
  const email = user ? user.email : text(form, "email", 254).toLowerCase();
  const phone = text(form, "phone", 40) || null;
  if (!isEmail(email)) return { error: "Please enter a valid email address." };

  if (!user) {
    const created = await createGuestAccount({ name, email, phone, password: String(form.get("password") ?? "") });
    if (!created.ok) return { error: created.error };
    await createSession({ id: created.id, role: "guest" });
    user = { id: created.id, name, email, phone, role: "guest" };
  }

  const result = await createBooking({
    unitId,
    userId: user.id,
    checkIn: text(form, "in", 10),
    checkOut: text(form, "out", 10),
    adults: int(form, "adults", 0),
    children: int(form, "children", 0),
    guestName: name,
    guestEmail: email,
    guestPhone: phone ?? user.phone,
    guestNote: composeNote(text(form, "eta", 40), text(form, "occasion", 40), text(form, "note", 1200)),
    paymentChoice,
    source: "web",
  });
  if (!result.ok) return { error: result.message };

  const { booking } = result;
  if (paymentChoice === "online") {
    const [unit] = await db.select({ name: units.name }).from(units).where(eq(units.id, booking.unitId)).limit(1);
    let url: string | null = null;
    try {
      const checkout = await createCheckout(booking, unit?.name ?? "El-Even room");
      if (checkout.ok) url = checkout.url;
    } catch (e) {
      console.error("Could not open Stripe checkout", e);
    }
    // If the payment page cannot be opened, the held booking page offers "Pay now" again.
    redirect(url ?? `/account/bookings/${booking.ref}?checkout=unavailable`);
  }
  redirect(`/account/bookings/${booking.ref}?new=1`);
}
