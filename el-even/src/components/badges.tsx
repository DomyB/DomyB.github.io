import type { Booking, BookingStatus, HousekeepingStatus, PaymentChoice, PaymentMethod, TicketStatus } from "@/db/schema";

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Awaiting confirmation",
  confirmed: "Confirmed",
  checked_in: "In house",
  checked_out: "Checked out",
  cancelled: "Cancelled",
  expired: "Hold expired",
};

export const PAYMENT_CHOICE_LABELS: Record<PaymentChoice, string> = {
  online: "Online payment",
  bank_transfer: "Bank transfer",
  on_arrival: "Pay at the property",
  arrange: "To be arranged with the team",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  stripe: "Online (Stripe)",
  bank_transfer: "Bank transfer",
  cash: "Cash",
  card_terminal: "Card terminal",
  other: "Other",
};

export const HOUSEKEEPING_LABELS: Record<HousekeepingStatus, string> = {
  clean: "Clean, ready",
  dirty: "Needs cleaning",
  cleaning: "Being cleaned",
  inspect: "Ready to inspect",
  out_of_order: "Out of order",
};

/** A pending booking whose hold has lapsed reads as expired even before it is swept. */
export function liveStatus(b: Pick<Booking, "status" | "holdExpiresAt">): BookingStatus {
  return b.status === "pending" && b.holdExpiresAt != null && b.holdExpiresAt < Date.now() ? "expired" : b.status;
}

const TONES = {
  neutral: "border-stone bg-white text-ink",
  good: "border-ok/40 bg-ok/10 text-ok",
  wait: "border-warn/40 bg-warn/10 text-warn",
  bad: "border-rosso/40 bg-rosso/10 text-rosso-deep",
  muted: "border-stone bg-travertine text-muted",
};

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof TONES; children: React.ReactNode }) {
  return <span className={`inline-block whitespace-nowrap border px-2 py-0.5 text-xs font-semibold ${TONES[tone]}`}>{children}</span>;
}

export function BookingBadge({ status }: { status: BookingStatus }) {
  const tone = status === "confirmed" || status === "checked_in" ? "good" : status === "pending" ? "wait" : status === "checked_out" ? "muted" : "bad";
  return <Badge tone={tone}>{BOOKING_STATUS_LABELS[status]}</Badge>;
}

export function TicketBadge({ status, labels }: { status: TicketStatus; labels: Record<TicketStatus, string> }) {
  const tone = status === "open" ? "bad" : status === "in_progress" ? "wait" : status === "done" ? "good" : "muted";
  return <Badge tone={tone}>{labels[status]}</Badge>;
}

export function HousekeepingBadge({ status }: { status: HousekeepingStatus }) {
  const tone = status === "clean" ? "good" : status === "dirty" || status === "out_of_order" ? "bad" : "wait";
  return <Badge tone={tone}>{HOUSEKEEPING_LABELS[status]}</Badge>;
}
