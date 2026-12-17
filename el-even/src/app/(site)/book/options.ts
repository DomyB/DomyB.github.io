/** The optional questions on the booking form. The answers travel to the team inside the guest's note. */
export const ARRIVAL_TIMES = [
  { value: "", label: "Not sure yet" },
  { value: "Before 15:00", label: "Before 15:00" },
  { value: "15:00 to 18:00", label: "15:00 – 18:00" },
  { value: "18:00 to 21:00", label: "18:00 – 21:00" },
  { value: "After 21:00", label: "After 21:00" },
] as const;

export const OCCASIONS = [
  { value: "", label: "Just a stay" },
  { value: "Anniversary", label: "Anniversary" },
  { value: "Honeymoon", label: "Honeymoon" },
  { value: "Birthday", label: "Birthday" },
  { value: "Family holiday", label: "Family holiday" },
  { value: "Work", label: "Work" },
] as const;

/** One note for the team: what the guest chose, then what they wrote. Unknown values are ignored. */
export function composeNote(eta: string, occasion: string, note: string): string | null {
  const lines = [
    ARRIVAL_TIMES.some((t) => t.value && t.value === eta) ? `Expected arrival: ${eta}.` : null,
    OCCASIONS.some((o) => o.value && o.value === occasion) ? `Occasion: ${occasion}.` : null,
    note.trim() || null,
  ].filter(Boolean);
  return lines.length ? lines.join("\n") : null;
}
