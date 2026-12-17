import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { databaseUrl, demoMode } from "../lib/demo";

async function main() {
  if (demoMode()) return console.log("No database is configured on Vercel: the site will run in demonstration mode. Nothing to migrate.");
  const url = databaseUrl();
  if (url.startsWith("file:")) mkdirSync(dirname(url.slice(5)), { recursive: true });
  const { db } = await import("./index");
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log(`Database is up to date (${url.startsWith("file:") ? url : "remote libSQL"}).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
