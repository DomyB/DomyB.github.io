import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { databaseAuthToken, databaseUrl } from "../lib/demo";
import * as schema from "./schema";

/* One database engine in every environment: a local SQLite file in development,
   a hosted libSQL (Turso) database in production. */

function isBusy(e: unknown): boolean {
  const text = `${(e as { code?: string })?.code ?? ""} ${e instanceof Error ? e.message : ""}`;
  return text.includes("SQLITE_BUSY") || text.includes("database is locked");
}

/** SQLite allows one writer at a time. When two requests write at the same
    moment, the second waits its turn and tries again instead of failing: this
    is what keeps simultaneous bookings and payment events safe. Write
    transactions begin with the lock already taken, so a retry never repeats
    work that was half done. */
function retryWhenBusy(client: Client): Client {
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const wrap = <A extends unknown[], R>(fn: (...args: A) => Promise<R>) =>
    async (...args: A): Promise<R> => {
      for (let attempt = 0; ; attempt++) {
        try {
          return await fn(...args);
        } catch (e) {
          if (!isBusy(e) || attempt >= 60) throw e;
          await sleep(15 + Math.random() * 25 * Math.min(attempt + 1, 6)); // up to about six seconds in all
        }
      }
    };
  client.execute = wrap(client.execute.bind(client)) as Client["execute"];
  client.batch = wrap(client.batch.bind(client)) as Client["batch"];
  client.transaction = wrap(client.transaction.bind(client)) as Client["transaction"];
  return client;
}

const globalForDb = globalThis as unknown as { __eeClient?: Client };

const client =
  globalForDb.__eeClient ??
  retryWhenBusy(createClient({ url: databaseUrl(), authToken: databaseAuthToken() }));
if (process.env.NODE_ENV !== "production") globalForDb.__eeClient = client;

export const db = drizzle(client, { schema });
export type Db = typeof db;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export { schema };
