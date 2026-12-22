"use client";

import { useId, useState } from "react";
import { useI18n } from "@/i18n/client";
import { DateRange } from "./date-range";
import { Stepper } from "./stepper";

const nightsBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/** Dates and guests. Submits as a plain GET to /book, so the chosen room, dates
    and guest count travel in the address and can be shared or bookmarked. */
export function StayForm({
  today,
  unit,
  maxGuests = 4,
  nightlyRateCents,
  initial,
  submitLabel,
  layout = "row",
}: {
  today: string;
  unit?: string;
  maxGuests?: number;
  /** When known, the cost of the chosen nights is shown straight away. The booking page has the final figure. */
  nightlyRateCents?: number | null;
  initial?: { checkIn?: string; checkOut?: string; adults?: number; children?: number };
  submitLabel?: string;
  /** row: one line across the page. stack: a narrow column. open: the calendar sits in the page. */
  layout?: "row" | "stack" | "open";
}) {
  const { t, f } = useI18n();
  const submit = submitLabel ?? t.stay.check;
  const [checkIn, setCheckIn] = useState(initial?.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initial?.checkOut ?? "");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const uid = useId();
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;

  const dates = (
    <DateRange
      today={today}
      unit={unit}
      checkIn={checkIn}
      checkOut={checkOut}
      open={calendarOpen}
      onOpenChange={setCalendarOpen}
      inline={layout === "open"}
      onChange={(a, b) => {
        setCheckIn(a);
        setCheckOut(b);
      }}
    />
  );
  const guests = (
    <>
      <Stepper id={`${uid}-adults`} name="adults" label={t.stay.adults} fewer={t.stay.fewerAdults} more={t.stay.moreAdults} min={1} max={maxGuests} initial={initial?.adults ?? 2} />
      <Stepper id={`${uid}-children`} name="children" label={t.stay.children} fewer={t.stay.fewerChildren} more={t.stay.moreChildren} min={0} max={Math.max(0, maxGuests - 1)} initial={initial?.children ?? 0} />
    </>
  );
  const estimate =
    nights > 0 ? (
      <p className="text-sm text-muted" aria-live="polite">
        <span className="text-ink">{f.plural(nights, t.stay.nights)}</span>
        {nightlyRateCents ? (
          <>
            {" "}
            · <span className="display text-xl text-ink">{f.money(nights * nightlyRateCents)}</span>
          </>
        ) : null}
      </p>
    ) : null;

  return (
    <form
      action="/book"
      method="get"
      className={layout === "row" ? "stay-row grid gap-x-10 gap-y-1 sm:grid-cols-2 sm:gap-y-5 lg:grid-cols-[1.7fr_0.7fr_0.7fr_auto] lg:items-end" : layout === "open" ? "grid gap-10" : "grid gap-5"}
      onSubmit={(e) => {
        if (!checkIn || !checkOut) {
          e.preventDefault();
          setCalendarOpen(true);
        }
      }}
    >
      {unit ? <input type="hidden" name="unit" value={unit} /> : null}
      {layout === "open" ? (
        <>
          {dates}
          <div className="grid gap-6 border-t border-stone pt-8 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            {guests}
            <div className="flex flex-col gap-2 sm:items-end">
              {estimate}
              <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={!nights}>
                {submit}
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className={layout === "row" ? "sm:col-span-2 lg:col-span-1" : ""}>{dates}</div>
          <div className={layout === "stack" ? "grid grid-cols-2 gap-3" : "contents"}>{guests}</div>
          {layout === "stack" ? estimate : null}
          <button type="submit" className={`btn btn-primary w-full lg:w-auto ${layout === "row" ? "mt-5 sm:col-span-2 sm:mt-2 lg:col-span-1 lg:mt-0" : "mt-2"}`}>
            {submit}
          </button>
        </>
      )}
    </form>
  );
}
