import type { Locale } from "../config";
import { de } from "./de";
import { en, type Messages } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { it } from "./it";

/* All the words of the site and the back office, by language. English is the
   original; the type of every other language is derived from it, so a missing
   or misspelt key is a compile error.

   One file per subject in each language folder:
     common   frame of every page, names of states and choices, counts
     client   words used by interactive components (the only part sent to the browser)
     errors   one sentence per error code in src/lib/errors.ts
     emails   emails to guests and alerts to the team
     home, about, location, rooms, book, account, auth, legal   the guest site
     staff    the back office */

export const messages: Record<Locale, Messages> = { en, it, de, fr, es };

export type { Messages };
