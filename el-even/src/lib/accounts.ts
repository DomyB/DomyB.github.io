import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { isEmail } from "./form";
import { hashPassword, newId, passwordProblem } from "./password";

export type NewAccount = { name: string; email: string; phone: string | null; password: string };

/** Shared by the sign-up page and the booking form. Callers apply their own rate limit. */
export async function createGuestAccount(input: NewAccount): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  if (input.name.length < 2) return { ok: false, error: "Please enter your full name." };
  if (!isEmail(input.email)) return { ok: false, error: "Please enter a valid email address." };
  const problem = passwordProblem(input.password);
  if (problem) return { ok: false, error: problem };
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
  if (existing) return { ok: false, error: "An account already exists for this email. Please sign in instead." };
  const id = newId();
  await db.insert(users).values({ id, name: input.name, email: input.email, phone: input.phone, role: "guest", passwordHash: await hashPassword(input.password) });
  return { ok: true, id };
}

