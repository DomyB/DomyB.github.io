"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

type Props = {
  today: string;
  /** When set, nights already taken for this room are struck out. */
  unit?: string;
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
  /** The form owns whether the calendar is open, so it can open it when dates are missing. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Show the calendar in the page, always open, instead of under a field. */
  inline?: boolean;
};

/** One field for both dates. Choose arrival, then departure, in a calendar that
    shows which nights are free. The values travel as plain `in` and `out` inputs. */
export function DateRange({ today, unit, checkIn, checkOut, onChange, open: openProp, onOpenChange: setOpen, inline = false }: Props) {
  const open = inline || openProp;
  const { t, f } = useI18n();
  const dt = t.dates;
  const pretty = (date: string, long = false) =>
    new Intl.DateTimeFormat(f.tag, { timeZone: "UTC", weekday: long ? "long" : "short", day: "numeric", month: long ? "long" : "short", year: long ? "numeric" : undefined }).format(new Date(`${date}T00:00:00Z`));
  const weekdays = useMemo(() => f.weekdays(), [f]);
  const uid = useId();
  const start = checkIn || today;
  const [view, setView] = useState({ y: Number(start.slice(0, 4)), m: Number(start.slice(5, 7)) - 1 });
  const [taken, setTaken] = useState<[string, string][] | null>(null);
  const [hover, setHover] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // Availability is fetched once, the first time the calendar opens.
  useEffect(() => {
    if (!open || !unit || taken) return;
    let cancelled = false;
    fetch(`/api/availability?unit=${encodeURIComponent(unit)}`)
      .then((r) => (r.ok ? r.json() : { taken: [] }))
      .then((d: { taken: [string, string][] }) => !cancelled && setTaken(d.taken))
      .catch(() => !cancelled && setTaken([]));
    return () => {
      cancelled = true;
    };
  }, [open, unit, taken]);

  useEffect(() => {
    if (!open || inline) return;
    const away = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, inline, setOpen]);

  // The calendar opens below its field: bring it fully into view when it would fall off screen.
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open && !inline) panel.current?.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [open, inline]);

  const nightTaken = useMemo(() => {
    const ranges = taken ?? [];
    return (night: string) => ranges.some(([a, b]) => night >= a && night < b);
  }, [taken]);
  const rangeFree = (from: string, to: string) => {
    for (let d = from; d < to; d = addDays(d, 1)) if (nightTaken(d)) return false;
    return true;
  };

  const choosingDeparture = Boolean(checkIn && !checkOut);
  const pick = (day: string) => {
    if (choosingDeparture && day > checkIn && rangeFree(checkIn, day)) {
      onChange(checkIn, day);
      if (!inline) {
        setOpen(false);
        trigger.current?.focus();
      }
      return;
    }
    if (!nightTaken(day)) onChange(day, "");
  };
  const dayDisabled = (day: string) => {
    if (day < today) return true;
    if (choosingDeparture && day > checkIn) return !rangeFree(checkIn, day);
    return nightTaken(day);
  };

  const months = [view, view.m === 11 ? { y: view.y + 1, m: 0 } : { y: view.y, m: view.m + 1 }];
  const move = (by: number) => setView((v) => {
    const m = v.m + by;
    return { y: v.y + Math.floor(m / 12), m: ((m % 12) + 12) % 12 };
  });
  const atStart = iso(view.y, view.m, 1) <= `${today.slice(0, 8)}01`;
  const rangeEnd = checkOut || (choosingDeparture && hover > checkIn ? hover : "");

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      if (inline) return;
      setOpen(false);
      trigger.current?.focus();
      return;
    }
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const current = (e.target as HTMLElement).dataset?.date;
    if (!step || !current) return;
    e.preventDefault();
    root.current?.querySelector<HTMLButtonElement>(`[data-date="${addDays(current, step)}"]`)?.focus();
  };

  return (
    <div ref={root} className="relative">
      <input type="hidden" name="in" value={checkIn} />
      <input type="hidden" name="out" value={checkOut} />
      {inline ? null : (
        <>
          <span className="label" id={`${uid}-label`}>{dt.label}</span>
          <button
            ref={trigger}
            type="button"
            className="field flex items-center justify-between gap-3 text-left"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-labelledby={`${uid}-label ${uid}-value`}
            onClick={() => setOpen(!open)}
          >
            <span id={`${uid}-value`} className={checkIn ? "" : "text-muted"}>
              {checkIn ? pretty(checkIn) : dt.arrival} <span className="px-1 text-brass" aria-hidden="true">→</span> <span className="sr-only">{dt.to}</span>
              {checkOut ? pretty(checkOut) : <span className="text-muted">{dt.departure}</span>}
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <rect x="3.5" y="5" width="17" height="15.5" />
              <path d="M3.5 9.5h17M8 3v4M16 3v4" />
            </svg>
          </button>
        </>
      )}

      {open ? (
        <div
          ref={panel}
          role={inline ? "group" : "dialog"}
          aria-label={dt.choose}
          className={inline ? "text-ink" : "absolute left-0 top-full z-50 mt-2 scroll-mb-6 w-[min(100vw-2.5rem,21rem)] border border-stone bg-paper p-4 text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.35)] sm:w-[42rem] sm:p-6"}
          onKeyDown={onKeyDown}
        >
          <div className="flex items-center justify-between">
            <button type="button" className="grid size-10 place-items-center border border-stone hover:border-ink disabled:opacity-30" onClick={() => move(-1)} disabled={atStart} aria-label={dt.previousMonth}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <p className={inline ? "display text-xl sm:text-2xl" : "text-sm text-muted"} aria-live="polite">
              {choosingDeparture ? dt.chooseDeparture : checkOut ? fmt(dt.range, { from: pretty(checkIn), to: pretty(checkOut) }) : dt.chooseArrival}
            </p>
            <button type="button" className="grid size-10 place-items-center border border-stone hover:border-ink" onClick={() => move(1)} aria-label={dt.nextMonth}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <div className="mt-4 grid gap-8 sm:grid-cols-2">
            {months.map(({ y, m }, index) => {
              const first = new Date(Date.UTC(y, m, 1));
              const offset = (first.getUTCDay() + 6) % 7;
              const length = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
              return (
                <div key={`${y}-${m}`} className={index === 1 ? "hidden sm:block" : ""}>
                  <p className="display text-center text-xl first-letter:uppercase">{f.monthYear(y, m)}</p>
                  <div className="mt-3 grid grid-cols-7 text-center text-[0.6875rem] uppercase tracking-[0.12em] text-muted" aria-hidden="true">
                    {weekdays.map((w) => <span key={w} className="py-1">{w}</span>)}
                  </div>
                  <div className="grid grid-cols-7 gap-y-1">
                    {Array.from({ length: offset }, (_, i) => <span key={`pad-${i}`} />)}
                    {Array.from({ length }, (_, i) => {
                      const day = iso(y, m, i + 1);
                      const edge = day === checkIn || day === checkOut;
                      const inRange = Boolean(checkIn && rangeEnd && day > checkIn && day < rangeEnd);
                      return (
                        <button
                          key={day}
                          type="button"
                          className="cal-day"
                          data-date={day}
                          data-edge={edge}
                          data-in-range={inRange}
                          data-today={day === today}
                          disabled={dayDisabled(day)}
                          aria-label={pretty(day, true)}
                          aria-pressed={edge}
                          onClick={() => pick(day)}
                          onPointerEnter={() => setHover(day)}
                          onFocus={() => setHover(day)}
                        >
                          {i + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-stone pt-3 text-sm">
            <p className="text-muted">{unit ? dt.takenHint : dt.nextStepHint}</p>
            {checkIn ? (
              <button type="button" className="link" onClick={() => onChange("", "")}>
                {dt.clear}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
