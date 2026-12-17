import { unitCatalogue } from "../content/units";
import { demoMode, DEMO_PASSWORD } from "../lib/demo";

/* npm run db:seed          units from the catalogue + the owner account
   npm run db:seed:demo     also placeholder rates and one account per role,
                            for local development and testing only */

const demo = process.argv.includes("--demo");

async function main() {
  if (demoMode()) return console.log("No database is configured on Vercel: the site will run in demonstration mode. Nothing to seed.");
  const { db } = await import("./index");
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
    if (process.env.VERCEL_ENV === "production") throw new Error("Demo data must not be seeded into a production database.");
    const password = process.env.SEED_DEMO_PASSWORD || DEMO_PASSWORD;
    await seedDemo(db, password);
    console.log(`Demo accounts (owner@, manager@, service@, housekeeping@, guest@example.test) use the password "${password}". Placeholder rates set (EUR 100 / 150 / 200).`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
