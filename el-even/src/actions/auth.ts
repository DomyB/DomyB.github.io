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
import { tError } from "@/i18n/errors";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";

const WINDOW = 15 * 60 * 1000;
// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = "scrypt$32768$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const t = (await getI18n()).m.auth.actions;
  const email = text(form, "email", 254).toLowerCase();
  const password = String(form.get("password") ?? "");
  const ip = await clientIp();
  if (!isEmail(email) || !password) return { error: t.credentials };

  const key = `login:${email}:${ip}`;
  if (!(await rateLimit(key, 8, WINDOW)) || !(await rateLimit(`login-ip:${ip}`, 40, WINDOW))) {
    return { error: t.tooManyAttempts };
  }

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid || !user.active) return { error: t.noMatch };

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
  const { m, f } = await getI18n();
  if (!(await rateLimit(`register:${await clientIp()}`, 10, 60 * 60 * 1000))) return { error: m.auth.actions.tooManyAccounts };
  const created = await createGuestAccount({
    name: text(form, "name", 120),
    email: text(form, "email", 254).toLowerCase(),
    phone: text(form, "phone", 40) || null,
    password: String(form.get("password") ?? ""),
  });
  if (!created.ok) return { error: tError(m.errors, created.error, f) };
  await createSession({ id: created.id, role: "guest" });
  const target = safeNext(form.get("next"), "/account");
  redirect(target.startsWith("/staff") ? "/account" : target);
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/");
}

export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  // The email is written in the language the person is reading the site in.
  const { m } = await getI18n();
  const email = text(form, "email", 254).toLowerCase();
  const same = { ok: m.auth.actions.resetSent };
  if (!isEmail(email)) return { error: m.errors.email_invalid };
  if (!(await rateLimit(`reset:${await clientIp()}`, 5, 60 * 60 * 1000))) return same;
  const [user] = await db.select().from(users).where(and(eq(users.email, email), eq(users.active, true))).limit(1);
  if (user) {
    const token = newToken();
    await db.delete(tokens).where(eq(tokens.userId, user.id));
    await db.insert(tokens).values({ id: hashToken(token), userId: user.id, purpose: "password_reset", expiresAt: Date.now() + 60 * 60 * 1000 });
    await sendEmail({
      to: user.email,
      subject: m.emails.passwordReset.subject,
      text: [
        fmt(m.emails.greeting, { name: user.name }),
        "",
        m.emails.passwordReset.lead,
        `${appUrl()}/reset-password?token=${token}`,
        "",
        m.emails.passwordReset.ignore,
        "",
        m.emails.signature,
      ].join("\n"),
    });
  }
  return same;
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const { m, f } = await getI18n();
  const token = text(form, "token", 200);
  const password = String(form.get("password") ?? "");
  const problem = passwordProblem(password);
  if (problem) return { error: tError(m.errors, problem, f) };
  const [row] = await db
    .select()
    .from(tokens)
    .where(and(eq(tokens.id, hashToken(token)), eq(tokens.purpose, "password_reset"), gt(tokens.expiresAt, Date.now())))
    .limit(1);
  if (!row) return { error: m.auth.actions.linkExpired };
  await db.update(users).set({ passwordHash: await hashPassword(password), passwordSet: true }).where(eq(users.id, row.userId));
  await db.delete(tokens).where(eq(tokens.userId, row.userId));
  await destroyAllSessions(row.userId);
  redirect("/login?reset=1");
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const t = (await getI18n()).m.auth.actions;
  const user = await getCurrentUser();
  if (!user) return { error: t.signInAgain };
  const name = text(form, "name", 120);
  if (name.length < 2) return { error: t.nameRequired };
  await db.update(users).set({ name, phone: text(form, "phone", 40) || null }).where(eq(users.id, user.id));
  return { ok: t.saved };
}

/** For an account opened automatically while booking: the first password needs no old one. */
export async function choosePassword(_: FormState, form: FormData): Promise<FormState> {
  const { m, f } = await getI18n();
  const t = m.auth.actions;
  const user = await getCurrentUser();
  if (!user) return { error: t.signInAgain };
  const [row] = await db.select({ passwordSet: users.passwordSet }).from(users).where(eq(users.id, user.id)).limit(1);
  if (!row || row.passwordSet) return { error: t.hasPassword };
  const next = String(form.get("password") ?? "");
  const problem = passwordProblem(next);
  if (problem) return { error: tError(m.errors, problem, f) };
  await db.update(users).set({ passwordHash: await hashPassword(next), passwordSet: true }).where(eq(users.id, user.id));
  // No refresh here: the confirmation stays on screen until the guest moves on.
  return { ok: t.passwordSaved };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const { m, f } = await getI18n();
  const t = m.auth.actions;
  const user = await getCurrentUser();
  if (!user) return { error: t.signInAgain };
  const [row] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  if (!row || !(await verifyPassword(String(form.get("current") ?? ""), row.passwordHash))) return { error: t.wrongCurrent };
  const next = String(form.get("password") ?? "");
  const problem = passwordProblem(next);
  if (problem) return { error: tError(m.errors, problem, f) };
  await db.update(users).set({ passwordHash: await hashPassword(next), passwordSet: true }).where(eq(users.id, user.id));
  // Sign out every other device, then keep this one signed in.
  await destroyAllSessions(user.id);
  await createSession(user);
  return { ok: t.passwordChanged };
}
