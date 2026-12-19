import { eq } from "drizzle-orm";
import { unitCatalogue } from "../content/units";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "../lib/demo";
import { hashPassword, newId, passwordProblem } from "../lib/password";
import type { Db } from "./index";
import { units, users, type Role } from "./schema";

/** Creates a database row for every room in the catalogue. Never overwrites rates or settings. */
export async function seedUnits(db: Db): Promise<void> {
  for (const u of unitCatalogue) {
    await db
      .insert(units)
      .values({ id: u.slug, name: u.name, maxGuests: u.defaults.maxGuests, minNights: u.defaults.minNights })
      .onConflictDoUpdate({ target: units.id, set: { name: u.name } });
  }
}

/** Creates an account unless one already exists for the email. Returns true when created. */
export async function ensureUser(db: Db, email: string, password: string, name: string, role: Role): Promise<boolean> {
  const problem = passwordProblem(password);
  if (problem) throw new Error(`Password for ${email}: ${problem}`);
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return false;
  await db.insert(users).values({ id: newId(), email, name, role, passwordHash: await hashPassword(password) });
  return true;
}

/** Sample accounts and sample rates. For development, tests and demonstration mode only. */
export async function seedDemo(db: Db, password = DEMO_PASSWORD): Promise<void> {
  for (const a of DEMO_ACCOUNTS) await ensureUser(db, a.email, password, a.name, a.role);
  const rates: Record<string, number> = { "il-giardino": 22000, "piano-nobile": 34000, "la-loggia": 29000, altana: 31000 };
  for (const u of unitCatalogue) {
    const nightlyRateCents = rates[u.slug];
    if (!nightlyRateCents) continue;
    await db.update(units).set({ nightlyRateCents, bookable: true, maxGuests: u.defaults.maxGuests }).where(eq(units.id, u.slug));
  }
}
