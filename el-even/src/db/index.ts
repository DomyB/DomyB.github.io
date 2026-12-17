import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/* PostgreSQL everywhere: a local server in development and tests, a hosted
   database (Neon, through Vercel) in production. */

const LOCAL_URL = "postgres://postgres:postgres@localhost:5432/el_even";

/** `direct` asks for a connection that bypasses the provider's pooler, which migrations need. */
export function databaseUrl(direct = false): string {
  const url =
    (direct ? process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING : undefined) ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL;
  if (url) return url;
  if (process.env.VERCEL) throw new Error("No database is connected: set DATABASE_URL (for example by adding a Neon database to this Vercel project).");
  return LOCAL_URL;
}

const globalForDb = globalThis as unknown as { __eePool?: Pool };

function createPool(): Pool {
  const pool = new Pool({ connectionString: databaseUrl(), max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 15_000 });
  // An idle connection dropped by the server must not take the process down.
  pool.on("error", (e) => console.error("Database connection error:", e.message));
  return pool;
}

export const pool = globalForDb.__eePool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.__eePool = pool;

export const db = drizzle(pool, { schema });
export type Db = typeof db;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

const WRITE_LOCK = 1107;

/** Runs the steps as one transaction, one caller at a time across every server
    instance. Each step that decides and then writes (is the apartment free? then
    book it; has this payment been applied? then apply it) goes through here, so
    two simultaneous requests can never both pass the check. The lock is released
    when the transaction ends. Do not start another write transaction inside one. */
export function writeTransaction<T>(steps: (tx: Tx) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${WRITE_LOCK})`);
    return steps(tx);
  });
}

export { schema };
