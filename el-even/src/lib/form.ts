/** What every form action returns, so forms can show one message in one place. */
export type FormState = { error?: string; ok?: string } | null;

export function text(form: FormData, name: string, max = 2000): string {
  const v = form.get(name);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function int(form: FormData, name: string, fallback = 0): number {
  const n = Number.parseInt(text(form, name), 10);
  return Number.isFinite(n) ? n : fallback;
}

export function isEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
