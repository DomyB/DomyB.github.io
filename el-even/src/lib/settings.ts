import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { settings } from "@/db/schema";

const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
  .nullable();

const schema = z.object({
  payments: z
    .object({
      bankTransfer: z
        .object({
          enabled: z.boolean().default(false),
          accountHolder: z.string().default(""),
          iban: z.string().default(""),
          bic: z.string().default(""),
        })
        .prefault({}),
      onArrival: z.object({ enabled: z.boolean().default(false) }).prefault({}),
    })
    .prefault({}),
  stay: z.object({ checkInFrom: time.default(null), checkOutBy: time.default(null) }).prefault({}),
  /** Where staff alerts (new booking, new request) are emailed. */
  notifyEmail: z.string().default(""),
});

export type Settings = z.infer<typeof schema>;

const KEY = "app";

export async function getSettings(): Promise<Settings> {
  const [row] = await db.select().from(settings).where(eq(settings.key, KEY)).limit(1);
  let raw: unknown = {};
  try {
    raw = row ? JSON.parse(row.value) : {};
  } catch {
    raw = {};
  }
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : schema.parse({});
}

export async function saveSettings(next: Settings): Promise<void> {
  const value = JSON.stringify(schema.parse(next));
  await db.insert(settings).values({ key: KEY, value }).onConflictDoUpdate({ target: settings.key, set: { value } });
}

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export type PaymentOption = "online" | "bank_transfer" | "on_arrival";

/** The ways a guest can pay right now, given what the owner has actually set up.
    Their wording is in the messages, under common.payment.options. */
export function paymentOptions(s: Settings): PaymentOption[] {
  const options: PaymentOption[] = [];
  if (stripeConfigured()) options.push("online");
  if (s.payments.bankTransfer.enabled && s.payments.bankTransfer.iban.trim()) options.push("bank_transfer");
  if (s.payments.onArrival.enabled) options.push("on_arrival");
  return options;
}
