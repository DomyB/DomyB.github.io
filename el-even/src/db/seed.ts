import { inArray } from "drizzle-orm";
import { unitCatalogue } from "../content/units";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, demoMode } from "../lib/demo";

/* npm run db:seed          units from the catalogue + the owner account
   npm run db:seed:demo     also placeholder rates and one account per role.
                            The same happens when DEMO_MODE=1 is set. */

const demo = process.argv.includes("--demo") || demoMode();

async function main() {
  const { db } = await import("./index");
  const { sessions, users } = await import("./schema");
  const { ensureUser, seedDemo, seedUnits } = await import("./seed-data");

  await seedUnits(db);
  console.log(`Units in the catalogue: ${unitCatalogue.map((u) => u.slug).join(", ")}`);

  const ownerEmail = process.env.SEED_OWNER_EMAIL?.trim().toLowerCase();
  const ownerPassword = process.env.SEED_OWNER_PASSWORD;
  if (ownerEmail && ownerPassword) {
    const created = await ensureUser(db, ownerEmail, ownerPassword, process.env.SEED_OWNER_NAME || "Owner", "owner");
    console.log(created ? `Created owner account: ${ownerEmail}` : `Account exists, left unchanged: ${ownerEmail}`);
  } else if (!demo) {
    console.log("No owner created: set SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD, then run this again.");
  }

  if (demo) {
    const password = process.env.SEED_DEMO_PASSWORD || DEMO_PASSWORD;
    await seedDemo(db, password);
    console.log(`Demo accounts (owner@, manager@, service@, housekeeping@, guest@example.test) use the password "${password}". Placeholder rates set (EUR 100 / 150 / 200).`);
  } else {
    // The sample accounts share a published password, so they must never work outside demonstration mode.
    const emails = DEMO_ACCOUNTS.map((a) => a.email);
    const closed = await db.update(users).set({ active: false }).where(inArray(users.email, emails)).returning({ id: users.id });
    if (closed.length) {
      await db.delete(sessions).where(inArray(sessions.userId, closed.map((u) => u.id)));
      console.log(`Demonstration mode is off: ${closed.length} sample account(s) switched off.`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
