/* Database location, and "demonstration mode".

   A Vercel deployment has no writable disk except /tmp, which is emptied
   whenever the server restarts. If the site is deployed there before a real
   database is connected, it runs in demonstration mode: a throw-away database
   with the placeholder apartments and one sample account per role, clearly
   labelled on every page. Connecting a database (DATABASE_URL, or the
   TURSO_DATABASE_URL that Vercel's Turso integration provides) ends it. */

const configuredUrl = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || "";

export function demoMode(): boolean {
  return Boolean(process.env.VERCEL) && !configuredUrl;
}

export function databaseUrl(): string {
  if (configuredUrl) return configuredUrl;
  return demoMode() ? "file:/tmp/el-even-demo.db" : "file:./data/el-even.db";
}

export function databaseAuthToken(): string | undefined {
  return process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined;
}

export const DEMO_PASSWORD = "el-even-demo-2026";

export const DEMO_ACCOUNTS = [
  { email: "owner@example.test", name: "Olivia Owner", role: "owner" },
  { email: "manager@example.test", name: "Marco Manager", role: "manager" },
  { email: "service@example.test", name: "Sara Service", role: "server" },
  { email: "housekeeping@example.test", name: "Carla Cleaner", role: "cleaner" },
  { email: "guest@example.test", name: "Greta Guest", role: "guest" },
] as const;
