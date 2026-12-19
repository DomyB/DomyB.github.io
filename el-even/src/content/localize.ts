/* The catalogue (units.ts), the house (house.ts) and the property facts
   (property.ts) are written in English. Their other languages live in
   content/translations/, one file per subject and language, holding the text
   only: same shape as the original, with numbers, slugs, image files and
   coordinates left out. This file lays a translation over the original. */

import type { Locale } from "@/i18n/config";
import type { House } from "./house";
import { launchBlockers, property } from "./property";
import type { UnitContent } from "./units";
import { house as houseDe } from "./translations/house.de";
import { house as houseEs } from "./translations/house.es";
import { house as houseFr } from "./translations/house.fr";
import { house as houseIt } from "./translations/house.it";
import { launchBlockers as blockersDe, property as propertyDe } from "./translations/property.de";
import { launchBlockers as blockersEs, property as propertyEs } from "./translations/property.es";
import { launchBlockers as blockersFr, property as propertyFr } from "./translations/property.fr";
import { launchBlockers as blockersIt, property as propertyIt } from "./translations/property.it";
import { units as unitsDe } from "./translations/units.de";
import { units as unitsEs } from "./translations/units.es";
import { units as unitsFr } from "./translations/units.fr";
import { units as unitsIt } from "./translations/units.it";

/** The text of `T` in another language: every string may be replaced, everything else is left out.
    Lists are translated item by item, in the same order as the original. */
export type Translation<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Translation<U>[]
    : T extends object
      ? { [K in keyof T]?: Translation<T[K]> }
      : never;

type Translated = Exclude<Locale, "en">;
export type Property = typeof property;
export type LaunchBlocker = { area: string; needed: string };

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Lays translated text over an original. Objects merge key by key and lists item by item;
    whatever the translation does not mention keeps its original value. */
export function overlay<T>(base: T, text: unknown): T {
  if (text === undefined || text === null) return base;
  if (typeof base === "string") return (typeof text === "string" ? text : base) as T;
  if (Array.isArray(base)) return (Array.isArray(text) ? base.map((item, i) => overlay(item, text[i])) : base) as T;
  if (isObject(base) && isObject(text)) {
    const out: Record<string, unknown> = { ...base };
    for (const key of Object.keys(text)) if (key in base) out[key] = overlay((base as Record<string, unknown>)[key], text[key]);
    return out as T;
  }
  return base;
}

const UNITS: Record<Translated, Record<string, Translation<UnitContent>>> = { it: unitsIt, de: unitsDe, fr: unitsFr, es: unitsEs };
const HOUSE: Record<Translated, Translation<House>> = { it: houseIt, de: houseDe, fr: houseFr, es: houseEs };
const PROPERTY: Record<Translated, Translation<Property>> = { it: propertyIt, de: propertyDe, fr: propertyFr, es: propertyEs };
const BLOCKERS: Record<Translated, LaunchBlocker[]> = { it: blockersIt, de: blockersDe, fr: blockersFr, es: blockersEs };

export function localizeUnit(unit: UnitContent, locale: Locale): UnitContent {
  return locale === "en" ? unit : overlay(unit, UNITS[locale][unit.slug]);
}

export function localizeHouse(house: House, locale: Locale): House {
  return locale === "en" ? house : overlay(house, HOUSE[locale]);
}

export function localizeProperty(locale: Locale): Property {
  return locale === "en" ? property : overlay(property, PROPERTY[locale]);
}

/** What is still needed before launch, for the owner's dashboard. */
export function localizeLaunchBlockers(locale: Locale): LaunchBlocker[] {
  return locale === "en" || BLOCKERS[locale].length !== launchBlockers.length ? launchBlockers : BLOCKERS[locale];
}
