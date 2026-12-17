/* Browser run-through of the whole guest and staff journey. Started by e2e/run.sh. */
const { chromium } = require("playwright");
const { Pool } = require("pg");
const Stripe = require("stripe");

const BASE = process.env.APP_URL || "http://localhost:3200";
const PASSWORD = process.env.SEED_DEMO_PASSWORD || "el-even-demo-2026";
const db = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: Boolean(ok) });
  console.log(`${ok ? "  ok  " : " FAIL "} ${name}${ok || !detail ? "" : `  → ${detail}`}`);
};
const iso = (offset) => {
  const d = new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date()) + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
};
const IN = iso(40), OUT = iso(43);
const stayQuery = (unit) => `unit=${unit}&in=${IN}&out=${OUT}&adults=2&children=0`;

async function login(page, email, password = PASSWORD) {
  await page.goto(`${BASE}/login`);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await Promise.all([page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 }), page.getByRole("button", { name: "Sign in" }).click()]);
}
const body = (page) => page.locator("body").innerText();
const noOverflow = (page) => page.evaluate(() => document.scrollingElement.scrollWidth <= window.innerWidth + 1);

async function webhook(payload, { sign = true } = {}) {
  const raw = JSON.stringify(payload);
  const signature = sign ? Stripe.webhooks.generateTestHeaderString({ payload: raw, secret: process.env.STRIPE_WEBHOOK_SECRET }) : "t=1,v1=bad";
  const res = await fetch(`${BASE}/api/stripe/webhook`, { method: "POST", headers: { "stripe-signature": signature, "content-type": "application/json" }, body: raw });
  return res.status;
}

(async () => {
  const browser = await chromium.launch();
  const consoleErrors = [];
  const ctx = async (opts = {}) => {
    const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
    c.on("page", (p) => {
      p.on("console", (m) => m.type() === "error" && !/favicon|404|401|tile\.openstreetmap/.test(m.text() + (m.location()?.url ?? "")) && consoleErrors.push(`${p.url()} ${m.text()}`));
      p.on("pageerror", (e) => consoleErrors.push(`${p.url()} ${e.message}`));
    });
    return c;
  };

  /* ---------------------------------------------------------- Public site */
  console.log("\nPublic site");
  const pub = await ctx();
  const page = await pub.newPage();
  for (const path of ["/", "/rooms", "/rooms/il-giardino", "/rooms/la-loggia", "/rooms/piano-nobile", "/about", "/location", "/contact", "/policies", "/privacy", "/book", "/login", "/register", "/forgot-password"]) {
    const res = await page.goto(BASE + path);
    const h1 = await page.locator("h1").count();
    check(`${path} loads with one main heading`, res.status() === 200 && h1 === 1, `status ${res.status()}, h1 ${h1}`);
  }
  check("unknown room gives 404", (await page.goto(`${BASE}/rooms/penthouse`)).status() === 404);
  check("account requires sign-in", (await page.goto(`${BASE}/account`), page.url().includes("/login?next=")));
  check("back office requires sign-in", (await page.goto(`${BASE}/staff/reservations`), page.url().includes("/login")));
  check("robots.txt and sitemap.xml are served", (await page.goto(`${BASE}/robots.txt`)).status() === 200 && (await page.goto(`${BASE}/sitemap.xml`)).status() === 200);

  await page.goto(BASE);
  check("home: headline, nav and Book are present", (await page.getByRole("heading", { level: 1, name: "Unusual hospitality in Rome" }).isVisible()) && (await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Rooms" }).isVisible()) && (await page.getByRole("banner").getByRole("link", { name: "Book", exact: true }).isVisible()));
  check("home: sample content is labelled as such", (await body(page)).includes("Sample content") && (await body(page)).includes("samples for demonstration"));
  check("home: availability can be checked from the first screen", await page.getByRole("button", { name: "Check availability" }).first().isVisible());

  /* ------------------------------------------------- One house, one address */
  console.log("\nThe house");
  check("home: the story is told in chapters", (await page.locator("#the-door, #the-house, #the-rooms, #a-day, #the-streets, #next-chapter").count()) === 6 && (await page.locator("#the-door h2").innerText()).replace(/\s+/g, " ").includes("Every stay begins with a key"));
  await page.getByRole("tab", { name: /La Loggia/ }).click();
  check("home: choosing a floor of the house shows its room", (await page.getByRole("tabpanel").innerText()).includes("stone bath") && (await page.getByRole("tabpanel").getByRole("link", { name: "See the room" }).getAttribute("href")) === "/rooms/la-loggia");
  await page.getByRole("tab", { name: /La Loggia/ }).press("ArrowRight");
  check("home: the rooms can be stepped through from the keyboard", (await page.getByRole("tab", { name: /Altana/ }).getAttribute("aria-selected")) === "true");
  await page.goto(`${BASE}/apartments`);
  check("old apartment addresses lead to the rooms", page.url().endsWith("/rooms"));
  check("rooms: all four are listed floor by floor and compared", (await page.getByRole("heading", { level: 2 }).allInnerTexts()).slice(0, 4).join("|") === "Il Giardino|Piano Nobile|La Loggia|L’Altana" && (await page.getByRole("table").getByRole("row").count()) === 5);
  await page.goto(`${BASE}/location`);
  await page.locator(".leaflet-container").waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /Villa Borghese/ }).click();
  check("location: one house on the map, and places nearby can be chosen", (await page.locator(".leaflet-container .map-pin-house").count()) === 1 && (await page.getByRole("button", { name: /Villa Borghese/ }).getAttribute("aria-pressed")) === "true" && (await body(page)).includes("Viale Parioli, 00197 Roma"));
  check("location: the single address is labelled as a sample", (await body(page)).includes("This address is a sample"));

  /* ------------------------------------------------ Room page + step inside */
  console.log("\nRoom page, gallery, Step inside");
  await page.goto(`${BASE}/rooms/il-giardino`);
  check("name, rate, Book and Step inside are visible at once", (await page.getByRole("heading", { level: 1, name: "Il Giardino" }).isVisible()) && (await page.getByRole("link", { name: "Book this room" }).first().isVisible()) && (await page.getByRole("button", { name: "Step inside" }).isVisible()) && (await body(page)).includes("€220"));
  const dialog = page.getByRole("dialog", { name: "Step inside Il Giardino" });
  check("Step inside is closed until asked for, and loads no frames", !(await dialog.isVisible()) && (await dialog.locator("img").count()) === 0);
  await page.getByRole("button", { name: "Step inside" }).click();
  check("Step inside opens on the doorway", (await dialog.isVisible()) && (await dialog.innerText()).includes("1 of 3"));
  await page.keyboard.press("ArrowRight");
  check("arrow key steps forward", (await dialog.innerText()).includes("2 of 3"));
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(6400);
  check("sequence advances on its own", (await dialog.innerText()).includes("2 of 3"));
  await dialog.getByRole("button", { name: /Skip to the/ }).click();
  check("skip jumps to the final frame, with name and booking action in reach", (await dialog.innerText()).includes("3 of 3") && (await dialog.getByRole("link", { name: "Book this room" }).isVisible()) && !(await dialog.getByRole("button", { name: /Skip/ }).isVisible()));
  await page.keyboard.press("Escape");
  check("Escape closes and returns focus to the button", !(await dialog.isVisible()) && (await page.evaluate(() => document.activeElement?.textContent?.includes("Step inside"))));

  const calm = await ctx({ reducedMotion: "reduce" });
  const calmPage = await calm.newPage();
  await calmPage.goto(`${BASE}/rooms/il-giardino`);
  await calmPage.getByRole("button", { name: "Step inside" }).click();
  const calmDialog = calmPage.getByRole("dialog", { name: "Step inside Il Giardino" });
  await calmPage.waitForTimeout(6400);
  check("reduced motion: no autoplay, no push-in, manual steps only", (await calmDialog.innerText()).includes("1 of 3") && (await calmDialog.getByRole("button", { name: "Pause" }).count()) === 0 && (await calmDialog.locator(".frame-media").first().evaluate((el) => getComputedStyle(el).animationName)) === "none");
  await calmDialog.getByRole("button", { name: "Next step" }).click();
  check("reduced motion: Next still works", (await calmDialog.innerText()).includes("2 of 3"));
  await calm.close();

  const firstPhoto = page.getByRole("button", { name: "Enlarge photo 1 of 5" });
  await firstPhoto.focus();
  await page.keyboard.press("Enter");
  const lightbox = page.getByRole("dialog", { name: /enlarged photograph/ });
  check("gallery opens from the keyboard", (await lightbox.isVisible()) && (await lightbox.innerText()).includes("1 / 5"));
  await page.keyboard.press("ArrowRight");
  check("gallery arrow keys move between photos", (await lightbox.innerText()).includes("2 / 5"));
  await page.keyboard.press("Escape");
  check("gallery closes with Escape", !(await lightbox.isVisible()));

  /* ------------------------------------------------------------- Booking */
  console.log("\nBooking and payment");
  await page.goto(`${BASE}/rooms/il-giardino`);
  const form = page.locator("#book");
  await form.getByRole("button", { name: /Dates/ }).click();
  const calendar = form.getByRole("dialog", { name: "Choose your dates" });
  const day = async (date) => {
    for (let i = 0; i < 24 && (await calendar.locator(`[data-date="${date}"]:visible`).count()) === 0; i++) await calendar.getByRole("button", { name: "Next month" }).click();
    return calendar.locator(`[data-date="${date}"]:visible`);
  };
  check("past days cannot be chosen in the calendar", await calendar.locator(`[data-date="${iso(-1)}"]`).first().isDisabled().catch(() => true));
  await (await day(IN)).click();
  await (await day(OUT)).click();
  check("the calendar closes with both dates chosen", !(await calendar.isVisible()) && (await form.locator('input[name="in"]').inputValue()) === IN && (await form.locator('input[name="out"]').inputValue()) === OUT);
  await Promise.all([page.waitForURL(/\/book\?/), page.getByRole("button", { name: "Check availability" }).click()]);
  const u = new URL(page.url());
  check("room, dates and guests carry into booking", u.searchParams.get("unit") === "il-giardino" && u.searchParams.get("in") === IN && u.searchParams.get("out") === OUT && u.searchParams.get("adults") === "2");
  check("total is shown before any details are asked", (await body(page)).includes("€660") && (await page.getByRole("heading", { name: "Your details" }).isVisible()));
  await page.getByLabel("Full name").fill("Giulia Prova");
  await page.getByLabel("Email").fill("giulia@example.test");
  await page.getByText("Choose a password now (optional)").click();
  await page.getByLabel("Choose a password").fill("short");
  await page.getByText("15:00 – 18:00").click();
  await page.getByText("Anniversary", { exact: true }).click();
  await page.getByLabel("Anything else we should know").fill("A cot, please.");
  await page.getByLabel(/privacy notice/).check();
  check("online payment is offered and preselected", await page.getByRole("radio", { name: /Pay securely online now/ }).isChecked());
  await page.getByLabel("Choose a password").fill("a-long-guest-password");
  await Promise.all([page.waitForURL(/\/account\/bookings\/EE-/, { timeout: 60000 }), page.getByRole("button", { name: "Continue" }).click()]);
  const ref1 = new URL(page.url()).pathname.split("/").pop();
  check("the reservation can be added to a calendar", ((await page.getByRole("link", { name: "Add to your calendar" }).getAttribute("href")) ?? "").startsWith("data:text/calendar") );
  check("booking is created and held; unavailable payment page degrades gracefully", page.url().includes("checkout=unavailable") && (await body(page)).includes("Awaiting confirmation") && (await page.getByRole("button", { name: /Pay €660 now/ }).isVisible()), page.url());
  const row1 = (await db.query("select id from bookings where ref = $1", [ref1])).rows[0];

  const event = { id: "evt_e2e_1", object: "event", type: "checkout.session.completed", data: { object: { id: "cs_test_e2e_1", object: "checkout.session", status: "complete", payment_status: "paid", amount_total: 66000, payment_intent: "pi_e2e_1", client_reference_id: ref1, payment_method_types: ["card"], metadata: { bookingId: row1.id, bookingRef: ref1 } } } };
  check("webhook rejects a forged payment notification", (await webhook(event, { sign: false })) === 400);
  check("booking is still unpaid after the forged notification", (await page.reload(), (await body(page)).includes("Awaiting confirmation")));
  check("webhook accepts a correctly signed notification", (await webhook(event)) === 200 && (await webhook(event)) === 200);
  await page.reload();
  const paidCount = Number((await db.query("select count(*) as n from payments where booking_id = $1", [row1.id])).rows[0].n);
  check("paid booking is confirmed exactly once, balance zero", (await body(page)).includes("Confirmed") && (await body(page)).includes("€0") && Number(paidCount) === 1, `payments ${paidCount}`);

  const g2 = await ctx();
  const p2 = await g2.newPage();
  await p2.goto(`${BASE}/book?${stayQuery("il-giardino")}`);
  check("the same nights cannot be booked twice", (await body(p2)).includes("Il Giardino is not available for those dates") && (await body(p2)).includes("Not available for these dates"));
  await p2.goto(`${BASE}/book?unit=il-giardino&in=${OUT}&out=${iso(45)}&adults=9&children=0`);
  check("capacity is enforced", (await body(p2)).includes("sleeps up to 2"));

  /* -------------------------------------------------------------- Owner */
  console.log("\nOwner");
  const ownerCtx = await ctx();
  const owner = await ownerCtx.newPage();
  await login(owner, "owner@example.test");
  check("owner lands on the dashboard with launch checklist", owner.url().endsWith("/staff") && /before the site goes live/i.test(await body(owner)));
  await owner.goto(`${BASE}/staff/settings`);
  await owner.getByLabel(/Offer bank transfer/).check();
  await owner.getByLabel("Account holder").fill("E2E TEST HOLDER");
  await owner.getByLabel("IBAN").fill("IT60 X054 2811 1010 0000 0123 456");
  await owner.getByLabel(/Let guests book without paying online/).check();
  await owner.getByLabel("Check-in from").fill("15:00");
  await owner.getByRole("button", { name: "Save settings" }).click();
  await owner.getByText("Settings saved.").waitFor();
  check("owner saves payment methods and stay times", true);
  await owner.goto(`${BASE}/policies`);
  check("stay information shows the owner's check-in time and payment methods", (await body(owner)).includes("From 15:00") && (await body(owner)).includes("Bank transfer"));
  await owner.goto(`${BASE}/staff/units`);
  const unitC = owner.locator("section", { has: owner.getByRole("heading", { name: "Piano Nobile" }) });
  await unitC.getByLabel("Per night (€)").fill("250");
  await unitC.getByRole("button", { name: "Save" }).click();
  await unitC.getByText("Saved.").waitFor();
  await owner.goto(`${BASE}/rooms`);
  check("owner's rate change shows on the public site", (await body(owner)).includes("€250"));
  await owner.goto(`${BASE}/staff/team`);
  await owner.getByLabel("Name", { exact: true }).fill("Nuova Addetta");
  await owner.locator("#n-email").fill("nuova@example.test");
  await owner.locator("#n-role").selectOption("cleaner");
  await owner.locator("#n-pw").fill("temporary-pass-123");
  await owner.getByRole("button", { name: "Add to the team" }).click();
  await owner.getByText(/can now sign in/).waitFor();
  check("owner adds a team member", (await owner.reload(), (await body(owner)).includes("nuova@example.test")));
  const self = owner.locator("section", { hasText: "(you)" });
  await self.locator("select").selectOption("manager");
  await self.getByRole("button", { name: "Save" }).click();
  check("owner cannot remove their own owner access", await self.getByText(/cannot remove your own owner access/).isVisible().catch(() => false) || (await self.getByText(/cannot remove your own/).waitFor({ timeout: 5000 }).then(() => true).catch(() => false)));

  /* -------------------------------------------- Second guest, bank transfer */
  await p2.goto(`${BASE}/book?${stayQuery("la-loggia")}`);
  await p2.getByLabel("Full name").fill("Henrik Test");
  await p2.getByLabel("Email").fill("henrik@example.test");
  await p2.getByRole("radio", { name: /Bank transfer/ }).check();
  await p2.getByLabel(/privacy notice/).check();
  await Promise.all([p2.waitForURL(/\/account\/bookings\/EE-/, { timeout: 30000 }), p2.getByRole("button", { name: "Continue" }).click()]);
  const ref2 = new URL(p2.url()).pathname.split("/").pop().split("?")[0];
  check("bank-transfer booking shows the property's bank details and the reference", (await body(p2)).includes("IT60X0542811101000000123456") && (await body(p2)).includes(ref2) && (await body(p2)).includes("€870"));
  check("a guest who booked without a password is invited to choose one", await p2.getByRole("heading", { name: "Keep this booking within reach" }).isVisible());
  await p2.locator("#bk-password").fill("another-guest-password");
  await p2.getByRole("button", { name: "Save password" }).click();
  await p2.getByText(/Password saved/).waitFor();
  check("after choosing a password the invitation is gone", (await p2.reload(), (await p2.getByRole("heading", { name: "Keep this booking within reach" }).count()) === 0));
  check("a guest cannot open another guest's booking", (await p2.goto(`${BASE}/account/bookings/${ref1}`)).status() === 404);
  check("a guest cannot enter the back office", (await p2.goto(`${BASE}/staff`), p2.url().endsWith("/account")));

  /* ------------------------------------------------------------ Manager */
  console.log("\nManager");
  const mgrCtx = await ctx();
  const mgr = await mgrCtx.newPage();
  await login(mgr, "manager@example.test");
  await mgr.goto(`${BASE}/staff/reservations`);
  check("both website bookings arrive in the reservations list", (await body(mgr)).includes("Giulia Prova") && (await body(mgr)).includes("Henrik Test"));
  await mgr.goto(`${BASE}/staff/reservations/${ref2}`);
  await mgr.getByRole("button", { name: "Record payment" }).click();
  await mgr.getByText("Confirmed", { exact: true }).waitFor(); // the page re-renders with the new state
  await mgr.reload();
  check("recording the transfer confirms the booking", (await body(mgr)).includes("Confirmed") && (await body(mgr)).includes("Bank transfer"));
  check("manager has no refund controls", !(await body(mgr)).includes("Record a refund"));
  await mgr.goto(`${BASE}/staff/reservations/${ref1}`);
  check("the guest's arrival time, occasion and note reach the back office", (await body(mgr)).includes("Expected arrival: 15:00 to 18:00.") && (await body(mgr)).includes("Occasion: Anniversary.") && (await body(mgr)).includes("A cot, please."));
  check("online payment is shown on the reservation", (await body(mgr)).includes("Online (Stripe)") && (await body(mgr)).includes("card"));
  await mgr.getByRole("button", { name: "Check in" }).click();
  await mgr.getByText("In house", { exact: true }).waitFor();
  check("manager checks the guest in", (await mgr.reload(), (await body(mgr)).includes("In house")));
  for (const path of ["/staff/team", "/staff/units", "/staff/settings", "/staff/activity"]) {
    await mgr.goto(BASE + path);
    check(`manager is kept out of ${path}`, mgr.url().endsWith("/staff"), mgr.url());
  }

  /* ------------------------------------------- Guest requests, complaints */
  console.log("\nGuest requests and complaints");
  await page.goto(`${BASE}/account/bookings/${ref1}`);
  const ask = async (category, details) => {
    await page.getByLabel("What do you need?").selectOption(category);
    await page.locator("#r-details").fill(details);
    await page.getByRole("button", { name: "Send request" }).click();
    await page.getByText(/Sent to the team as request #/).waitFor();
  };
  await ask("service", "Two espressos and a cornetto please");
  await ask("housekeeping", "Fresh towels for the bathroom");
  await page.getByText("Something is wrong?").click();
  await page.getByLabel("In a few words").fill("Noise from the street");
  await page.getByLabel("What happened").fill("There was loud noise outside until two in the morning.");
  await page.getByRole("button", { name: "Send to the manager" }).click();
  await page.getByText(/gone to the manager as #/).waitFor();
  await page.reload();
  check("guest sees their three requests on the booking", (await page.locator("a[href^='/account/requests/']").count()) === 3);

  /* ------------------------------------------------------------- Server */
  console.log("\nService staff");
  const srvCtx = await ctx();
  const srv = await srvCtx.newPage();
  await login(srv, "service@example.test");
  let t = await body(srv);
  check("service staff land on their queue and see only service requests", srv.url().includes("/staff/requests") && t.includes("Two espressos") && !t.includes("Fresh towels") && !t.includes("Noise from the street"));
  check("service staff see the first name only, no surname or email", t.includes("Giulia") && !t.includes("Prova") && !t.includes("giulia@example.test"));
  check("service staff have no reservations, housekeeping or settings in their menu", !t.includes("Reservations") && !t.includes("Housekeeping") && !t.includes("Settings"));
  for (const path of ["/staff", "/staff/reservations", `/staff/reservations/${ref1}`, "/staff/housekeeping", "/staff/team"]) {
    await srv.goto(BASE + path);
    check(`service staff are kept out of ${path}`, srv.url().endsWith("/staff/requests"), srv.url());
  }
  const complaintId = (await db.query("select id from tickets where kind = 'complaint' limit 1")).rows[0].id;
  check("service staff cannot open a complaint by address", (await srv.goto(`${BASE}/staff/requests/${complaintId}`)).status() === 404);
  check("service staff cannot list complaints by address", (await srv.goto(`${BASE}/staff/requests?kind=complaint`), !(await body(srv)).includes("Noise from the street")));
  await srv.goto(`${BASE}/staff/requests`);
  await srv.getByRole("link", { name: /Two espressos/ }).click();
  await srv.waitForURL(/\/staff\/requests\/.+/);
  check("request detail hides guest email and booking from service staff", !(await body(srv)).includes("giulia@example.test") && !(await body(srv)).includes(ref1));
  await srv.getByRole("button", { name: "Start: I am on it" }).click();
  await srv.getByText("Taken by Sara Service.").waitFor();
  await srv.getByLabel("Message").fill("On our way, ten minutes.");
  await srv.getByRole("button", { name: "Reply to guest" }).click();
  await srv.getByText("Reply sent.").waitFor();
  await srv.getByLabel("Message").fill("Guest prefers oat milk");
  await srv.getByRole("button", { name: "Add internal note" }).click();
  await srv.getByText("Note added.").waitFor();
  await page.goto(`${BASE}/account`);
  await page.getByRole("link", { name: /Food, drink/ }).click();
  await page.waitForURL(/\/account\/requests\//);
  t = await body(page);
  check("guest sees the reply and status, never the internal note", t.includes("On our way, ten minutes.") && t.includes("In progress") && !t.includes("oat milk"));

  /* ------------------------------------------------------------ Cleaner */
  console.log("\nHousekeeping staff");
  const clnCtx = await ctx();
  const cln = await clnCtx.newPage();
  await login(cln, "housekeeping@example.test");
  t = await body(cln);
  check("housekeeping staff land on the board with no guest names, contacts or money", cln.url().endsWith("/staff/housekeeping") && t.includes("Il Giardino") && !t.includes("Giulia") && !t.includes("Henrik") && !t.includes("€"));
  const cardB = cln.locator("section", { has: cln.getByRole("heading", { name: "La Loggia" }) });
  await cardB.getByLabel("Status").selectOption("cleaning");
  await cardB.getByRole("button", { name: "Save" }).click();
  await cardB.getByText("Saved.").waitFor();
  await cardB.getByText("Report something broken or missing").click();
  await cardB.getByLabel("What is the problem").fill("Bedside lamp does not switch on");
  await cardB.getByRole("button", { name: "Send to maintenance" }).click();
  await cardB.getByText(/Reported as #/).waitFor();
  check("housekeeping updates a unit and reports a fault", (await cln.reload(), (await body(cln)).includes("Being cleaned")));
  await cln.goto(`${BASE}/staff/requests`);
  t = await body(cln);
  check("housekeeping queue shows towels and the fault, not food orders or complaints", t.includes("Fresh towels") && t.includes("Bedside lamp") && !t.includes("Two espressos") && !t.includes("Noise from the street"));
  for (const path of ["/staff", "/staff/reservations", "/staff/units", "/staff/settings"]) {
    await cln.goto(BASE + path);
    check(`housekeeping staff are kept out of ${path}`, cln.url().endsWith("/staff/housekeeping"), cln.url());
  }

  /* ---------------------------------------- Manager: complaint, check-out */
  console.log("\nComplaint handling, check-out, enquiries");
  await mgr.goto(`${BASE}/staff/requests?kind=complaint`);
  check("complaint reaches the manager, marked urgent for an in-house guest", (await body(mgr)).includes("Noise from the street") && (await body(mgr)).includes("Urgent"));
  await mgr.getByRole("link", { name: /Noise from the street/ }).click();
  await mgr.waitForURL(/\/staff\/requests\/.+/);
  check("manager sees who complained and the booking", (await body(mgr)).includes("giulia@example.test") && (await body(mgr)).includes(ref1));
  await mgr.getByLabel("Message").fill("We are very sorry. We have moved you to the quiet side.");
  await mgr.getByRole("button", { name: "Reply to guest" }).click();
  await mgr.getByText("Reply sent.").waitFor();
  await page.goto(`${BASE}/account/requests/${complaintId}`);
  check("guest reads the manager's answer to the complaint", (await body(page)).includes("moved you to the quiet side"));
  await mgr.goto(`${BASE}/staff/reservations/${ref1}`);
  await mgr.getByRole("button", { name: "Check out" }).click();
  await mgr.getByText("Checked out", { exact: true }).waitFor();
  await cln.goto(`${BASE}/staff/housekeeping`);
  const cardA = cln.locator("section", { has: cln.getByRole("heading", { name: "Il Giardino" }) });
  check("check-out puts the room on the cleaning list", (await cardA.innerText()).includes("Needs cleaning"));

  await page.goto(`${BASE}/contact`);
  await page.getByLabel("Name").fill("Prospective Guest");
  await page.getByLabel("Email").fill("prospect@example.test");
  await page.getByLabel("Message").fill("Do you have an apartment for six people in May?");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText(/reached the team/).waitFor();
  await mgr.goto(`${BASE}/staff/requests?kind=enquiry`);
  check("contact form message is delivered to the staff inbox", (await body(mgr)).includes("six people in May"));

  /* ------------------------------------------------ Owner: money and audit */
  await owner.goto(`${BASE}/staff/reservations/${ref1}`);
  check("owner can refund an online payment (control present, not sent in this test)", (await body(owner)).includes("Refund to the guest’s payment method"));
  await owner.goto(`${BASE}/staff/reservations/${ref2}`);
  await owner.getByText("Record a refund given outside the website").click();
  await owner.locator("#rf-amount").fill("50");
  await owner.getByRole("button", { name: "Record refund" }).click();
  await owner.getByText("Refund recorded.").waitFor();
  check("owner records a refund and the balance follows", (await owner.reload(), (await body(owner)).includes("€820") && (await body(owner)).includes("-€50")));
  await owner.goto(`${BASE}/staff/activity`);
  t = await body(owner);
  check("activity log names who did what", t.includes("Marco Manager") && t.includes("booking.checked_in") && t.includes("payment.recorded") && t.includes("Olivia Owner") && t.includes("settings.updated"));
  check("emails are stored when no provider is connected", t.includes("stored, not sent") && t.includes("giulia@example.test"));

  /* ---------------------------------------------------------------- Auth */
  console.log("\nSign-in safety");
  const anon = await (await ctx()).newPage();
  await anon.goto(`${BASE}/login`);
  await anon.getByLabel("Email").fill("giulia@example.test");
  await anon.getByLabel("Password").fill("definitely-wrong");
  await anon.getByRole("button", { name: "Sign in" }).click();
  check("wrong password is refused with a neutral message", await anon.getByText(/do not match an active account/).waitFor({ timeout: 10000 }).then(() => true).catch(() => false));
  await anon.goto(`${BASE}/login?next=https://example.org/`);
  await anon.getByLabel("Email").fill("giulia@example.test");
  await anon.getByLabel("Password").fill("a-long-guest-password");
  await Promise.all([anon.waitForURL((x) => !x.pathname.startsWith("/login")), anon.getByRole("button", { name: "Sign in" }).click()]);
  check("sign-in never redirects off the site", anon.url() === `${BASE}/account`, anon.url());
  await anon.getByRole("button", { name: "Sign out" }).click();
  await anon.waitForURL(BASE + "/");
  check("after sign-out the account is closed again", (await anon.goto(`${BASE}/account`), anon.url().includes("/login")));
  await anon.goto(`${BASE}/forgot-password`);
  await anon.getByLabel("Email").fill("nobody@example.test");
  await anon.getByRole("button", { name: "Send the link" }).click();
  check("password reset does not reveal whether an account exists", await anon.getByText(/If an account exists/).waitFor({ timeout: 10000 }).then(() => true).catch(() => false));
  const cookies = await pub.cookies();
  const sess = cookies.find((c) => c.name === "ee_session");
  check("session cookie is HttpOnly and SameSite=Lax", sess && sess.httpOnly && sess.sameSite === "Lax");

  /* ------------------------------------------------------ Phone and tablet */
  console.log("\nPhone and tablet");
  for (const [label, viewport] of [["phone", { width: 390, height: 844 }], ["tablet", { width: 820, height: 1180 }]]) {
    const c = await ctx({ viewport, hasTouch: true });
    const m = await c.newPage();
    for (const path of ["/", "/rooms", "/rooms/il-giardino", `/book?${stayQuery("piano-nobile")}`, "/about", "/location", "/contact", "/policies"]) {
      await m.goto(BASE + path);
      check(`${label}: ${path.split("?")[0]} fits the screen without sideways scrolling`, await noOverflow(m));
    }
    if (label === "phone") {
      await m.goto(BASE);
      await m.getByRole("button", { name: "Open menu" }).click();
      const menu = m.getByRole("dialog", { name: "Menu" });
      check("phone: menu opens with every destination and Book", (await menu.getByRole("link", { name: "Rooms" }).isVisible()) && (await menu.getByRole("link", { name: "Book a stay" }).isVisible()));
      await Promise.all([m.waitForURL(/\/rooms$/), menu.getByRole("link", { name: "Rooms" }).click()]);
      await m.goto(`${BASE}/rooms/il-giardino`);
      check("phone: a Book button stays in reach on the room page", await m.locator("div.fixed").getByRole("link", { name: "Book" }).isVisible());
      await m.getByRole("button", { name: "Step inside" }).click();
      check("phone: Step inside works and can be closed", await m.getByRole("dialog", { name: /Step inside/ }).isVisible());
      await m.getByRole("button", { name: /Close and return/ }).click();
      await login(m, "housekeeping@example.test");
      check("phone: housekeeping board fits the screen", await noOverflow(m));
    }
    await c.close();
  }

  check("no browser console errors anywhere", consoleErrors.length === 0, consoleErrors.slice(0, 5).join(" | "));
  await browser.close();
  await db.end();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length} of ${results.length} checks passed.`);
  if (failed.length) {
    console.log("Failed:\n" + failed.map((f) => " - " + f.name).join("\n"));
    process.exit(1);
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
