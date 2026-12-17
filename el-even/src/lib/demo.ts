/* Demonstration mode, switched on with DEMO_MODE=1.

   For a deployment that is shown around before launch: the placeholder
   apartments are visible, one sample account per role exists, every page says
   so, and search engines are told to stay away. Remove the variable to go
   live; the next `npm run db:seed` then switches the sample accounts off. */

export function demoMode(): boolean {
  return process.env.DEMO_MODE === "1";
}

export const DEMO_PASSWORD = "el-even-demo-2026";

export const DEMO_ACCOUNTS = [
  { email: "owner@example.test", name: "Olivia Owner", role: "owner" },
  { email: "manager@example.test", name: "Marco Manager", role: "manager" },
  { email: "service@example.test", name: "Sara Service", role: "server" },
  { email: "housekeeping@example.test", name: "Carla Cleaner", role: "cleaner" },
  { email: "guest@example.test", name: "Greta Guest", role: "guest" },
] as const;
