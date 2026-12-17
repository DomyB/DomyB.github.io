import type { Booking, BookingStatus, HousekeepingStatus, TicketStatus } from "@/db/schema";

/* The names of states are in the messages, under common.status and common.payment:
   pass the right list as `labels`. */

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
  return <span className={`inline-block max-w-full border sm:whitespace-nowrap px-2 py-0.5 text-xs font-semibold ${TONES[tone]}`}>{children}</span>;
}

export function BookingBadge({ status, labels }: { status: BookingStatus; labels: Record<BookingStatus, string> }) {
  const tone = status === "confirmed" || status === "checked_in" ? "good" : status === "pending" ? "wait" : status === "checked_out" ? "muted" : "bad";
  return <Badge tone={tone}>{labels[status]}</Badge>;
}

export function TicketBadge({ status, labels }: { status: TicketStatus; labels: Record<TicketStatus, string> }) {
  const tone = status === "open" ? "bad" : status === "in_progress" ? "wait" : status === "done" ? "good" : "muted";
  return <Badge tone={tone}>{labels[status]}</Badge>;
}

export function HousekeepingBadge({ status, labels }: { status: HousekeepingStatus; labels: Record<HousekeepingStatus, string> }) {
  const tone = status === "clean" ? "good" : status === "dirty" || status === "out_of_order" ? "bad" : "wait";
  return <Badge tone={tone}>{labels[status]}</Badge>;
}
