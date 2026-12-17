/* Checks the translations against the English original, without a database.
   Usage: npx tsx scripts/check-i18n.ts [namespace ...]
   With no argument every namespace and the content translations are checked. */

import { house } from "../src/content/house";
import { launchBlockers, property } from "../src/content/property";
import { unitCatalogue } from "../src/content/units";
import { house as houseDe } from "../src/content/translations/house.de";
import { house as houseEs } from "../src/content/translations/house.es";
import { house as houseFr } from "../src/content/translations/house.fr";
import { house as houseIt } from "../src/content/translations/house.it";
import * as propertyDe from "../src/content/translations/property.de";
import * as propertyEs from "../src/content/translations/property.es";
import * as propertyFr from "../src/content/translations/property.fr";
import * as propertyIt from "../src/content/translations/property.it";
import { units as unitsDe } from "../src/content/translations/units.de";
import { units as unitsEs } from "../src/content/translations/units.es";
import { units as unitsFr } from "../src/content/translations/units.fr";
import { units as unitsIt } from "../src/content/translations/units.it";
import { messages } from "../src/i18n/messages";

const only = process.argv.slice(2);
const wanted = (name: string) => only.length === 0 || only.includes(name);
const problems: string[] = [];
const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");
const tags = (s: string) => (s.match(/<\/?\w+>/g) ?? []).sort().join(",");

/** Messages: every key present, same placeholders and tags, nothing left in English by accident. */
function walk(a: unknown, b: unknown, path: string) {
  if (typeof a === "string") {
    if (typeof b !== "string" || !b.trim()) problems.push(`${path}: missing`);
    else if (placeholders(a) !== placeholders(b)) problems.push(`${path}: placeholders differ (${placeholders(a)} / ${placeholders(b)})`);
    else if (tags(a) !== tags(b)) problems.push(`${path}: tags differ`);
    else if (a === b && /[a-z]{4,} [a-z]{3,}/.test(a)) problems.push(`${path}: same as English ("${a.slice(0, 50)}")`);
  } else if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) problems.push(`${path}: list length differs`);
    else a.forEach((item, i) => walk(item, b[i], `${path}[${i}]`));
  } else if (a && typeof a === "object") {
    for (const key of Object.keys(a)) walk((a as Record<string, unknown>)[key], (b as Record<string, unknown> | undefined)?.[key], `${path}.${key}`);
    for (const key of Object.keys((b as object) ?? {})) if (!(key in (a as object))) problems.push(`${path}.${key}: not in English`);
  }
}

/** Content: every piece of prose in the original has a translation. Names, files and codes are skipped. */
const SKIP = /(^|\.)(slug|numeral|src|role|focus|time|status|officialSite|email|phone|whatsapp|company|registeredOffice|privacyEmail|vatNumber|cin|houseAddress|villaAddress|poster|endsOn)$|^(name|kind|languages)$|^languages\.|address\.(street|postcode|city)$|shared\[\d+\]\.image$/;
function content(base: unknown, text: unknown, path: string, label: string) {
  if (typeof base === "string") {
    if (SKIP.test(path) || !/[A-Za-z]{3,}/.test(base)) return;
    if (typeof text !== "string" || !text.trim()) problems.push(`${label} ${path}: not translated ("${base.slice(0, 50)}")`);
  } else if (Array.isArray(base)) {
    base.forEach((item, i) => content(item, Array.isArray(text) ? text[i] : undefined, `${path}[${i}]`, label));
  } else if (base && typeof base === "object") {
    for (const key of Object.keys(base)) {
      const next = path ? `${path}.${key}` : key;
      if (SKIP.test(next)) continue;
      content((base as Record<string, unknown>)[key], (text as Record<string, unknown> | undefined)?.[key], next, label);
    }
  }
}

for (const locale of ["it", "de", "fr", "es"] as const) {
  for (const ns of Object.keys(messages.en) as (keyof typeof messages.en)[]) {
    if (wanted(ns)) walk(messages.en[ns], messages[locale][ns], `${locale}.${ns}`);
  }
}
if (wanted("units")) {
  const all = { it: unitsIt, de: unitsDe, fr: unitsFr, es: unitsEs };
  for (const [locale, units] of Object.entries(all)) for (const unit of unitCatalogue) content(unit, units[unit.slug], "", `units.${locale} ${unit.slug}:`);
}
if (wanted("house")) {
  const all = { it: houseIt, de: houseDe, fr: houseFr, es: houseEs };
  for (const [locale, text] of Object.entries(all)) content(house, text, "", `house.${locale}:`);
}
if (wanted("property")) {
  const all = { it: propertyIt, de: propertyDe, fr: propertyFr, es: propertyEs };
  for (const [locale, text] of Object.entries(all)) {
    content(property, text.property, "", `property.${locale}:`);
    if (text.launchBlockers.length !== launchBlockers.length) problems.push(`property.${locale}: launchBlockers has ${text.launchBlockers.length} entries, expected ${launchBlockers.length}`);
  }
}

if (problems.length) {
  console.log(problems.join("\n"));
  console.log(`\n${problems.length} problem(s).`);
  process.exit(1);
}
console.log("Translations are complete.");
