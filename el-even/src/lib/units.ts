import { db } from "@/db";
import { units, type Unit } from "@/db/schema";
import { localizeUnit } from "@/content/localize";
import { publicUnits, type UnitContent } from "@/content/units";
import type { Locale } from "@/i18n/config";

export type PublicUnit = { content: UnitContent; ops: Unit | null; canBook: boolean };

/** Catalogue content, in the reader's language, joined with operational data (rate, capacity, bookable). */
export async function listPublicUnits(locale: Locale): Promise<PublicUnit[]> {
  const rows = await db.select().from(units);
  const bySlug = new Map(rows.map((r) => [r.id, r]));
  return publicUnits().map((original) => {
    const content = localizeUnit(original, locale);
    const ops = bySlug.get(content.slug) ?? null;
    return { content, ops, canBook: Boolean(ops?.bookable && ops.nightlyRateCents) };
  });
}

export async function getPublicUnit(slug: string, locale: Locale): Promise<PublicUnit | null> {
  return (await listPublicUnits(locale)).find((u) => u.content.slug === slug) ?? null;
}
