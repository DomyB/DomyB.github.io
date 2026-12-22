import { cookies, headers } from "next/headers";
import { cache } from "react";
import { getCurrentUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { DEFAULT_LOCALE, HOUSE_LOCALE, isLocale, LOCALE_COOKIE, negotiate, type Locale } from "./config";
import { i18nFor } from "./index";

/** The language of the person making this request:
    1. the one they chose with the language switcher;
    2. otherwise, for a signed-in member of staff, the language the house works in;
    3. otherwise the best match for their browser's languages;
    4. otherwise English. */
export const getLocale = cache(async (): Promise<Locale> => {
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;
  const user = await getCurrentUser();
  if (user && isStaff(user.role)) return HOUSE_LOCALE;
  return negotiate((await headers()).get("accept-language")) ?? DEFAULT_LOCALE;
});

/** Everything a page or action needs to speak the reader's language:
    `m` the messages, `f` the date, money and plural formatters. */
export async function getI18n() {
  return i18nFor(await getLocale());
}
