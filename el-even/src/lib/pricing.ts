import type { Unit } from "@/db/schema";
import { isIsoDate, nightsBetween } from "./dates";
import { appError, type AppError, type ErrorCode } from "./errors";

export type StayInput = { checkIn: string; checkOut: string; adults: number; children: number };

export type Quote =
  | { ok: true; nights: number; nightlyRateCents: number; totalCents: number }
  | { ok: false; code: QuoteErrorCode; error: AppError };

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
  const fail = (code: QuoteErrorCode, error: ErrorCode, params?: AppError["params"]): Quote => ({ ok: false, code, error: appError(error, params) });

  if (!isIsoDate(stay.checkIn) || !isIsoDate(stay.checkOut)) return fail("dates_invalid", "dates_invalid");
  if (stay.checkIn < today) return fail("in_past", "in_past");
  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  if (nights < 1) return fail("order", "order");
  if (nights > MAX_NIGHTS) return fail("too_long", "too_long", { max: MAX_NIGHTS });
  if (nightsBetween(today, stay.checkIn) > MAX_ADVANCE_DAYS) return fail("dates_invalid", "too_far");
  if (!Number.isInteger(stay.adults) || !Number.isInteger(stay.children) || stay.adults < 1 || stay.children < 0) {
    return fail("guests", "no_adult");
  }
  if (stay.adults + stay.children > unit.maxGuests) {
    return fail("guests", unit.maxGuests === 1 ? "too_many_guests_one" : "too_many_guests", { n: unit.maxGuests });
  }
  if (!unit.bookable || unit.nightlyRateCents == null || unit.nightlyRateCents <= 0) {
    return fail("not_bookable", "not_bookable");
  }
  if (nights < unit.minNights) return fail("min_nights", "min_nights", { n: unit.minNights });

  return { ok: true, nights, nightlyRateCents: unit.nightlyRateCents, totalCents: nights * unit.nightlyRateCents };
}
