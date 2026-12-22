/* What went wrong, without saying it in any particular language. Logic returns
   one of these; the page or action that talks to the person turns it into a
   sentence with `tError` (src/i18n/errors.ts). */

export type ErrorCode =
  // stays and prices
  | "dates_invalid"
  | "in_past"
  | "order"
  | "too_long"
  | "too_far"
  | "no_adult"
  | "too_many_guests"
  | "too_many_guests_one"
  | "not_bookable"
  | "min_nights"
  // bookings
  | "unit_not_found"
  | "dates_taken"
  | "booking_not_found"
  | "step_not_allowed"
  | "hold_lapsed_taken"
  // payments
  | "amount_missing"
  | "amount_over_due"
  | "refund_too_large"
  | "paid_not_confirmed"
  | "already_paid"
  | "cannot_pay_online"
  | "hold_lapsed"
  | "payment_page_failed"
  | "cannot_refund_online"
  | "refund_max"
  | "refund_refused"
  | "provider"
  // accounts
  | "password_short"
  | "password_long"
  | "password_predictable"
  | "name_required"
  | "email_invalid"
  | "account_exists";

export type AppError = {
  code: ErrorCode;
  /** Values for the sentence. A number called `amount` is money in cents. */
  params?: Record<string, string | number>;
  /** The error behind this one, shown where the sentence has `{reason}`. */
  cause?: AppError;
};

export const appError = (code: ErrorCode, params?: AppError["params"], cause?: AppError): AppError => ({ code, ...(params ? { params } : {}), ...(cause ? { cause } : {}) });
