"use server";

import { and, eq, gt } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { tokens, users } from "@/db/schema";
import { clearRateLimit, clientIp, createSession, destroyAllSessions, destroySession, getCurrentUser, rateLimit, safeNext } from "@/lib/auth";
import { appUrl, sendEmail } from "@/lib/email";
import { isEmail, text, type FormState } from "@/lib/form";
import { hashPassword, hashToken, newToken, passwordProblem, verifyPassword } from "@/lib/password";
import { createGuestAccount } from "@/lib/accounts";
import { isStaff, staffHome } from "@/lib/permissions";

const WINDOW = 15 * 60 * 1000;
// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = "scrypt$32768$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email", 254).toLowerCase();
  const password = String(form.get("password") ?? "");
  const ip = await clientIp();
  if (!isEmail(email) || !password) return { error: "Enter your email and password." };

  const key = `login:${email}:${ip}`;
  if (!(await rateLimit(key, 8, WINDOW)) || !(await rateLimit(`login-ip:${ip}`, 40, WINDOW))) {
    return { error: "Too many attempts. Please wait fifteen minutes and try again, or reset your password." };
  }

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid || !user.active) return { error: "That email and password do not match an active account." };

  await clearRateLimit(key);
  await createSession(user);
  const next = form.get("next");
  if (isStaff(user.role)) {
    const target = safeNext(next, staffHome(user.role));
    redirect(target.startsWith("/staff") ? target : staffHome(user.role));
  }
  const target = safeNext(next, "/account");
  redirect(target.startsWith("/staff") ? "/account" : target);
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  if (!(await rateLimit(`register:${await clientIp()}`, 10, 60 * 60 * 1000))) return { error: "Too many accounts created from this connection. Please try later." };
  const created = await createGuestAccount({
    name: text(form, "name", 120),
    email: text(form, "email", 254).toLowerCase(),
    phone: text(form, "phone", 40) || null,
    password: String(form.get("password") ?? ""),
  });
  if (!created.ok) return { error: created.error };
  await createSession({ id: created.id, role: "guest" });
  const target = safeNext(form.get("next"), "/account");
  redirect(target.startsWith("/staff") ? "/account" : target);
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/");
}

export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email", 254).toLowerCase();
  const same = { ok: "If an account exists for that address, a link to choose a new password is on its way. It is valid for one hour." };
  if (!isEmail(email)) return { error: "Please enter a valid email address." };
  if (!(await rateLimit(`reset:${await clientIp()}`, 5, 60 * 60 * 1000))) return same;
  const [user] = await db.select().from(users).where(and(eq(users.email, email), eq(users.active, true))).limit(1);
  if (user) {
    const token = newToken();
    await db.delete(tokens).where(eq(tokens.userId, user.id));
    await db.insert(tokens).values({ id: hashToken(token), userId: user.id, purpose: "password_reset", expiresAt: Date.now() + 60 * 60 * 1000 });
    await sendEmail({
      to: user.email,
      subject: "Choose a new El-Even password",
      text: `Dear ${user.name},\n\nUse this link within one hour to choose a new password:\n${appUrl()}/reset-password?token=${token}\n\nIf you did not ask for this, you can ignore this email.\n\nEl-Even`,
    });
  }
  return same;
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const token = text(form, "token", 200);
  const password = String(form.get("password") ?? "");
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  const [row] = await db
    .select()
    .from(tokens)
    .where(and(eq(tokens.id, hashToken(token)), eq(tokens.purpose, "password_reset"), gt(tokens.expiresAt, Date.now())))
    .limit(1);
  if (!row) return { error: "This link has expired or was already used. Please request a new one." };
  await db.update(users).set({ passwordHash: await hashPassword(password), passwordSet: true }).where(eq(users.id, row.userId));
  await db.delete(tokens).where(eq(tokens.userId, row.userId));
  await destroyAllSessions(row.userId);
  redirect("/login?reset=1");
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const name = text(form, "name", 120);
  if (name.length < 2) return { error: "Please enter your name." };
  await db.update(users).set({ name, phone: text(form, "phone", 40) || null }).where(eq(users.id, user.id));
  return { ok: "Saved." };
}

/** For an account opened automatically while booking: the first password needs no old one. */
export async function choosePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const [row] = await db.select({ passwordSet: users.passwordSet }).from(users).where(eq(users.id, user.id)).limit(1);
  if (!row || row.passwordSet) return { error: "This account already has a password. Change it from your account page." };
  const next = String(form.get("password") ?? "");
  const problem = passwordProblem(next);
  if (problem) return { error: problem };
  await db.update(users).set({ passwordHash: await hashPassword(next), passwordSet: true }).where(eq(users.id, user.id));
  // No refresh here: the confirmation stays on screen until the guest moves on.
  return { ok: "Password saved. You can now sign in from any device." };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const [row] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  if (!row || !(await verifyPassword(String(form.get("current") ?? ""), row.passwordHash))) return { error: "Your current password is not correct." };
  const next = String(form.get("password") ?? "");
  const problem = passwordProblem(next);
  if (problem) return { error: problem };
  await db.update(users).set({ passwordHash: await hashPassword(next), passwordSet: true }).where(eq(users.id, user.id));
  // Sign out every other device, then keep this one signed in.
  await destroyAllSessions(user.id);
  await createSession(user);
  return { ok: "Password changed. Other devices have been signed out." };
}
