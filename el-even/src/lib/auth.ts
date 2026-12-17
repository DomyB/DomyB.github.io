import { and, eq, gt, lt } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { rateLimits, sessions, users, type User } from "@/db/schema";
import { hashToken, newToken } from "./password";
import { can, isStaff, staffHome, type Permission } from "./permissions";

const COOKIE = "ee_session";
const GUEST_TTL = 30 * 24 * 60 * 60 * 1000;
const STAFF_TTL = 12 * 60 * 60 * 1000; // staff sign in again each shift

export type SessionUser = Pick<User, "id" | "email" | "name" | "phone" | "role">;

export async function createSession(user: Pick<User, "id" | "role">): Promise<void> {
  const token = newToken();
  const expiresAt = Date.now() + (isStaff(user.role) ? STAFF_TTL : GUEST_TTL);
  await db.insert(sessions).values({ id: hashToken(token), userId: user.id, expiresAt });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
  // Opportunistic clean-up of expired sessions.
  await db.delete(sessions).where(lt(sessions.expiresAt, Date.now()));
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select({ id: users.id, email: users.email, name: users.name, phone: users.phone, role: users.role })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, Date.now()), eq(users.active, true)))
    .limit(1);
  return row ?? null;
});

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  jar.delete(COOKIE);
}

/** Signs a user out everywhere, e.g. after a password change or deactivation. */
export async function destroyAllSessions(userId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

export { safeNext } from "./safe-next";

export async function requireUser(next = "/account"): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Guest area: staff accounts are sent to the back office instead. */
export async function requireGuest(next = "/account"): Promise<SessionUser> {
  const user = await requireUser(next);
  if (isStaff(user.role)) redirect(staffHome(user.role));
  return user;
}

export async function requireStaff(permission?: Permission): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/staff");
  if (!isStaff(user.role)) redirect("/account");
  if (permission && !can(user.role, permission)) redirect(staffHome(user.role));
  return user;
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** Fixed-window limiter backed by the database, so it holds across server instances.
    Returns false when the caller is over the limit. */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const nowMs = Date.now();
  return db.transaction(
    async (tx) => {
      const [row] = await tx.select().from(rateLimits).where(eq(rateLimits.key, key)).limit(1);
      if (!row || row.resetAt < nowMs) {
        await tx
          .insert(rateLimits)
          .values({ key, count: 1, resetAt: nowMs + windowMs })
          .onConflictDoUpdate({ target: rateLimits.key, set: { count: 1, resetAt: nowMs + windowMs } });
        return true;
      }
      if (row.count >= limit) return false;
      await tx.update(rateLimits).set({ count: row.count + 1 }).where(eq(rateLimits.key, key));
      return true;
    },
    { behavior: "immediate" },
  );
}

export async function clearRateLimit(key: string): Promise<void> {
  await db.delete(rateLimits).where(eq(rateLimits.key, key));
}
