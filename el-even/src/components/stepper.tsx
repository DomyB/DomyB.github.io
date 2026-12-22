"use client";

import { useState } from "react";

/** A number chosen with − and +. The value travels as a plain form field. */
export function Stepper({ id, name, label, fewer, more, min, max, initial }: { id: string; name: string; label: string; /** Names of the two buttons, for screen readers. */ fewer: string; more: string; min: number; max: number; initial: number }) {
  const [value, setValue] = useState(Math.min(max, Math.max(min, initial)));
  return (
    <div className="stay-field">
      <span className="label" id={`${id}-label`}>
        {label}
      </span>
      <div className="stay-line" role="group" aria-labelledby={`${id}-label`}>
        <button type="button" className="stay-step" onClick={() => setValue((v) => Math.max(min, v - 1))} disabled={value <= min} aria-label={fewer}>
          −
        </button>
        <output id={id} className="min-w-6 text-center tabular-nums" aria-live="polite" aria-labelledby={`${id}-label`}>
          {value}
        </output>
        <button type="button" className="stay-step" onClick={() => setValue((v) => Math.min(max, v + 1))} disabled={value >= max} aria-label={more}>
          +
        </button>
      </div>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}
