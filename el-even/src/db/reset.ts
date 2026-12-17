import { Pool } from "pg";
import { databaseUrl } from "./index";

/* Empties a database completely. Used by the test runs only, and refuses to
   touch anything that is not a local database. */
async function main() {
  const url = new URL(databaseUrl(true));
  if (!["localhost", "127.0.0.1"].includes(url.hostname)) throw new Error(`Refusing to reset a database on ${url.hostname}: only local databases can be reset.`);
  const pool = new Pool({ connectionString: url.toString(), max: 1 });
  try {
    await pool.query("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;");
  } finally {
    await pool.end();
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
