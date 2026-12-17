import { execSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

/** Every test run starts from an empty database with the real migrations applied. */
export default function setup() {
  mkdirSync("./data", { recursive: true });
  for (const f of ["test.db", "test.db-shm", "test.db-wal"]) rmSync(`./data/${f}`, { force: true });
  execSync("npx tsx src/db/migrate.ts", { env: { ...process.env, DATABASE_URL: "file:./data/test.db" }, stdio: "pipe" });
}
