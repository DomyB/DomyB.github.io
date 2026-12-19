/* The optional questions on the booking form. Stored on the booking as codes;
   their wording is in the messages, under common.arrival and common.occasion. */

export const ARRIVAL_WINDOWS = ["before_15", "15_18", "18_21", "after_21"] as const;
export type ArrivalWindow = (typeof ARRIVAL_WINDOWS)[number];

export const OCCASIONS = ["anniversary", "honeymoon", "birthday", "family", "work"] as const;
export type Occasion = (typeof OCCASIONS)[number];

export function arrivalWindow(value: unknown): ArrivalWindow | null {
  return (ARRIVAL_WINDOWS as readonly unknown[]).includes(value) ? (value as ArrivalWindow) : null;
}

export function occasion(value: unknown): Occasion | null {
  return (OCCASIONS as readonly unknown[]).includes(value) ? (value as Occasion) : null;
}
