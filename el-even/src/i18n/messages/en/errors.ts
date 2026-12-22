import type { ErrorCode } from "@/lib/errors";

/* One sentence for each thing that can go wrong in the booking, payment and
   account logic (the codes are in src/lib/errors.ts). {amount} is money,
   already formatted; {reason} is another of these sentences. */

export const errors: Record<ErrorCode, string> = {
  dates_invalid: "Choose an arrival and a departure date.",
  in_past: "The arrival date has already passed.",
  order: "Departure must be after arrival.",
  too_long: "For stays longer than {max} nights, please contact us.",
  too_far: "That arrival date is too far ahead to book online.",
  no_adult: "At least one adult is needed for a booking.",
  too_many_guests: "This room sleeps up to {n} guests.",
  too_many_guests_one: "This room sleeps one guest.",
  not_bookable: "This room cannot be booked online yet. Please contact us.",
  min_nights: "The minimum stay here is {n} nights.",
  unit_not_found: "That room could not be found.",
  dates_taken: "Those dates have just been taken. Please choose different dates.",
  booking_not_found: "Booking not found.",
  step_not_allowed: "That step is not possible for this booking as it stands now. Reload the page to see its current state.",
  hold_lapsed_taken: "The hold lapsed and those dates have since been taken by another booking.",
  amount_missing: "Enter an amount.",
  amount_over_due: "That is more than the {amount} still due.",
  refund_too_large: "A refund cannot be larger than what has been paid.",
  paid_not_confirmed: "Payment recorded, but the booking could not be confirmed: {reason}",
  already_paid: "This booking is already paid.",
  cannot_pay_online: "This booking can no longer be paid online.",
  hold_lapsed: "The hold on these dates has lapsed. Please make a new booking.",
  payment_page_failed: "The payment page could not be opened. Please try again.",
  cannot_refund_online: "That payment cannot be refunded online.",
  refund_max: "Enter an amount up to {amount}.",
  refund_refused: "The refund was refused by the payment provider.",
  provider: "{text}",
  password_short: "Use at least {min} characters.",
  password_long: "That password is too long.",
  password_predictable: "Choose a less predictable password.",
  name_required: "Please enter your full name.",
  email_invalid: "Please enter a valid email address.",
  account_exists: "An account already exists for this email. Please sign in instead.",
};

export type ErrorMessages = typeof errors;
