/* Stay dates are plain ISO calendar dates ("2027-03-14"), never timestamps, so
   they cannot drift across time zones. "Today" is the property's day in Rome. */

export const PROPERTY_TIME_ZONE = "Europe/Rome";

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86_400_000);
}

export function todayInRome(at: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: PROPERTY_TIME_ZONE }).format(at);
}

/* Dates and money are written for people by the formatters in src/i18n/format.ts,
   which know the reader's language. */

/** Parses "1,234.50" or "1234,5" typed by staff into cents. Returns null if not a valid amount. */
export function parseMoneyToCents(input: string): number | null {
  const cleaned = input.trim().replace(/[€\s]/g, "");
  if (!/^\d{1,7}([.,]\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned.replace(",", ".")) * 100);
}
