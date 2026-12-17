"use client";

import { useState } from "react";

function plusDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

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

  return (
    <form action="/book" method="get" className={layout === "row" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.7fr_0.7fr_auto] lg:items-end" : "grid gap-4"}>
      {unit ? <input type="hidden" name="unit" value={unit} /> : null}
      <div className={layout === "stack" ? "grid grid-cols-2 gap-3" : "contents"}>
        <div>
          <label className="label" htmlFor="stay-in">Arrival</label>
          <input
            id="stay-in"
            className="field"
            type="date"
            name="in"
            required
            min={today}
            value={checkIn}
            onChange={(e) => {
              const v = e.target.value;
              setCheckIn(v);
              if (v && (!checkOut || checkOut <= v)) setCheckOut(plusDays(v, 1));
            }}
          />
        </div>
        <div>
          <label className="label" htmlFor="stay-out">Departure</label>
          <input id="stay-out" className="field" type="date" name="out" required min={checkIn ? plusDays(checkIn, 1) : plusDays(today, 1)} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
        </div>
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
