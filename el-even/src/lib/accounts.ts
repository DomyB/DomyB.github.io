import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { appError, type AppError } from "./errors";
import { isEmail } from "./form";
import { hashPassword, newId, newToken, passwordProblem } from "./password";

/** Leave `password` empty to open the account without one: the guest stays signed in on
    this device and is invited to choose a password afterwards. */
export type NewAccount = { name: string; email: string; phone: string | null; password: string };

/** Shared by the sign-up page and the booking form. Callers apply their own rate limit. */
export async function createGuestAccount(input: NewAccount): Promise<{ ok: true; id: string } | { ok: false; error: AppError }> {
  if (input.name.length < 2) return { ok: false, error: appError("name_required") };
  if (!isEmail(input.email)) return { ok: false, error: appError("email_invalid") };
  const chosen = input.password.length > 0;
  const problem = chosen ? passwordProblem(input.password) : null;
  if (problem) return { ok: false, error: problem };
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
  if (existing) return { ok: false, error: appError("account_exists") };
  const id = newId();
  await db.insert(users).values({ id, name: input.name, email: input.email, phone: input.phone, role: "guest", passwordSet: chosen, passwordHash: await hashPassword(chosen ? input.password : newToken()) });
  return { ok: true, id };
}

