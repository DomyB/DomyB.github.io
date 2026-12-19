/* Copies the pool site (../piscina, a static site kept at the root of the
   repository) into public/piscina, so that it is served at /piscina next to
   the house. The copy is not committed: it is made again before every dev
   server and every build, so the pool site has a single source.
   Usage: node scripts/copy-piscina.mjs */

import { cpSync, existsSync, rmSync } from "node:fs";
import { basename, dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const from = join(here, "..", "..", "piscina");
const to = join(here, "..", "public", "piscina");

// Not for the web: the notes, the Google Apps Script backend and local experiments.
const skip = new Set(["README.md", "backend", "_prova"]);

if (!existsSync(join(from, "index.html"))) {
  console.error(`copy-piscina: ${from} not found. The pool site lives in the repository's piscina/ folder.`);
  process.exit(1);
}

rmSync(to, { recursive: true, force: true });
cpSync(from, to, {
  recursive: true,
  filter: (src) => {
    const rel = relative(from, src);
    if (!rel) return true;
    const top = rel.split(sep)[0];
    return !skip.has(top) && !basename(src).startsWith(".");
  },
});
console.log(`copy-piscina: ${relative(process.cwd(), from)} → ${relative(process.cwd(), to)}`);
