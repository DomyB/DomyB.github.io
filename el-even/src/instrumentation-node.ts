import { join } from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { demoMode } from "./lib/demo";

/** Demonstration mode only: build the throw-away database for this server instance. */
export async function prepareDemoDatabase() {
  if (!demoMode()) return;
  const { db } = await import("./db");
  const { seedDemo, seedUnits } = await import("./db/seed-data");
  await migrate(db, { migrationsFolder: join(process.cwd(), "drizzle") });
  await seedUnits(db);
  await seedDemo(db);
  console.log("El-Even is running in demonstration mode with a temporary database.");
}
