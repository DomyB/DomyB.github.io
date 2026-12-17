import type { Unit } from "@/db/schema";
import { isIsoDate, nightsBetween } from "./dates";

export type StayInput = { checkIn: string; checkOut: string; adults: number; children: number };

export type Quote =
  | { ok: true; nights: number; nightlyRateCents: number; totalCents: number }
  | { ok: false; code: QuoteErrorCode; message: string };

export type QuoteErrorCode =
  | "dates_invalid"
  | "in_past"
  | "order"
  | "too_long"
  | "min_nights"
  | "guests"
  | "not_bookable";

export const MAX_NIGHTS = 60;
/** How far ahead a stay may start. */
export const MAX_ADVANCE_DAYS = 540;

type QuotableUnit = Pick<Unit, "nightlyRateCents" | "minNights" | "maxGuests" | "bookable">;

/** The single place a stay is validated and priced. Total = nights × the unit's nightly rate.
    City tourist tax is not included: the property has not confirmed how it is collected. */
export function quoteStay(unit: QuotableUnit, stay: StayInput, today: string): Quote {
  const fail = (code: QuoteErrorCode, message: string): Quote => ({ ok: false, code, message });

  if (!isIsoDate(stay.checkIn) || !isIsoDate(stay.checkOut)) return fail("dates_invalid", "Choose an arrival and a departure date.");
  if (stay.checkIn < today) return fail("in_past", "The arrival date has already passed.");
  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  if (nights < 1) return fail("order", "Departure must be after arrival.");
  if (nights > MAX_NIGHTS) return fail("too_long", `For stays longer than ${MAX_NIGHTS} nights, please contact us.`);
  if (nightsBetween(today, stay.checkIn) > MAX_ADVANCE_DAYS) return fail("dates_invalid", "That arrival date is too far ahead to book online.");
  if (!Number.isInteger(stay.adults) || !Number.isInteger(stay.children) || stay.adults < 1 || stay.children < 0) {
    return fail("guests", "At least one adult is needed for a booking.");
  }
  if (stay.adults + stay.children > unit.maxGuests) {
    return fail("guests", `This apartment sleeps up to ${unit.maxGuests} ${unit.maxGuests === 1 ? "guest" : "guests"}.`);
  }
  if (!unit.bookable || unit.nightlyRateCents == null || unit.nightlyRateCents <= 0) {
    return fail("not_bookable", "This apartment cannot be booked online yet. Please contact us.");
  }
  if (nights < unit.minNights) return fail("min_nights", `The minimum stay here is ${unit.minNights} nights.`);

  return { ok: true, nights, nightlyRateCents: unit.nightlyRateCents, totalCents: nights * unit.nightlyRateCents };
}
