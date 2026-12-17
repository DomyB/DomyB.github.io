import { execSync } from "node:child_process";

export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL || "postgres://postgres:postgres@localhost:5432/el_even_test";

/** Every test run starts from an empty database with the real migrations applied. */
export default function setup() {
  const env = { ...process.env, DATABASE_URL: TEST_DATABASE_URL, DATABASE_URL_UNPOOLED: "" };
  execSync("npx tsx src/db/reset.ts && npx tsx src/db/migrate.ts", { env, stdio: "pipe" });
}
