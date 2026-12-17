import { db } from "@/db";
import { units, type Unit } from "@/db/schema";
import { publicUnits, type UnitContent } from "@/content/units";

export type PublicUnit = { content: UnitContent; ops: Unit | null; canBook: boolean };

/** Catalogue content joined with operational data (rate, capacity, bookable). */
export async function listPublicUnits(): Promise<PublicUnit[]> {
  const rows = await db.select().from(units);
  const bySlug = new Map(rows.map((r) => [r.id, r]));
  return publicUnits().map((content) => {
    const ops = bySlug.get(content.slug) ?? null;
    return { content, ops, canBook: Boolean(ops?.bookable && ops.nightlyRateCents) };
  });
}

export async function getPublicUnit(slug: string): Promise<PublicUnit | null> {
  return (await listPublicUnits()).find((u) => u.content.slug === slug) ?? null;
}
