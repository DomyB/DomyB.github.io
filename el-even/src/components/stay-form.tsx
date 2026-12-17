"use client";

import { useState } from "react";
import { DateRange } from "./date-range";

/** Dates and guests. Submits as a plain GET to /book, so the selected apartment,
    dates and guest count travel in the address and can be shared or bookmarked. */
export function StayForm({
  today,
  unit,
  maxGuests = 6,
  initial,
  submitLabel = "Check availability",
  layout = "row",
}: {
  today: string;
  unit?: string;
  maxGuests?: number;
  initial?: { checkIn?: string; checkOut?: string; adults?: number; children?: number };
  submitLabel?: string;
  layout?: "row" | "stack";
}) {
  const [checkIn, setCheckIn] = useState(initial?.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initial?.checkOut ?? "");
  const [calendarOpen, setCalendarOpen] = useState(false);

  return (
    <form
      action="/book"
      method="get"
      className={layout === "row" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.7fr_0.6fr_0.6fr_auto] lg:items-end" : "grid gap-4"}
      onSubmit={(e) => {
        if (!checkIn || !checkOut) {
          e.preventDefault();
          setCalendarOpen(true);
        }
      }}
    >
      {unit ? <input type="hidden" name="unit" value={unit} /> : null}
      <div className={layout === "row" ? "sm:col-span-2 lg:col-span-1" : ""}>
        <DateRange
          today={today}
          unit={unit}
          checkIn={checkIn}
          checkOut={checkOut}
          open={calendarOpen}
          onOpenChange={setCalendarOpen}
          onChange={(a, b) => {
            setCheckIn(a);
            setCheckOut(b);
          }}
        />
      </div>
      <div className={layout === "stack" ? "grid grid-cols-2 gap-3" : "contents"}>
        <div>
          <label className="label" htmlFor="stay-adults">Adults</label>
          <select id="stay-adults" className="field" name="adults" defaultValue={initial?.adults ?? 2}>
            {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="stay-children">Children</label>
          <select id="stay-children" className="field" name="children" defaultValue={initial?.children ?? 0}>
            {Array.from({ length: maxGuests }, (_, i) => i).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>
      <button type="submit" className="btn btn-primary w-full lg:w-auto">
        {submitLabel}
      </button>
    </form>
  );
}
