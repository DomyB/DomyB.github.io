# El-Even

The website, booking engine, guest accounts and back office for El-Even (apartments in Rome, [el-even.com](https://el-even.com/)).

One Next.js application with three parts:

| Part | Address | Who uses it |
| --- | --- | --- |
| Public site | `/`, `/apartments`, `/about`, `/location`, `/contact`, `/policies`, `/privacy`, `/book` | Anyone |
| Guest account | `/login`, `/register`, `/account` | Guests who booked: reservations, payment, requests, complaints |
| Back office | `/staff` | Owner, manager, service staff, housekeeping |

## Run it locally

Needs Node.js 20.19 or newer and a PostgreSQL database. Any of these works: a local PostgreSQL server, `docker run -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=el_even postgres:16`, or a free Neon database (paste its address into `DATABASE_URL`).

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run db:migrate && npm run db:seed:demo
```

```bash
npm run dev
```

Open http://localhost:3000. The demo seed creates one account per role, all with the password `el-even-demo-2026`:

| Email | Role |
| --- | --- |
| `owner@example.test` | Owner |
| `manager@example.test` | Manager |
| `service@example.test` | Service |
| `housekeeping@example.test` | Housekeeping |
| `guest@example.test` | Guest |

For a real installation use `npm run setup` instead of the demo seed. It creates only the owner named in `SEED_OWNER_EMAIL` / `SEED_OWNER_PASSWORD`; the owner then adds everyone else under **Team**.

## What each role can do

| | Owner | Manager | Service | Housekeeping |
| --- | --- | --- | --- | --- |
| Reservations: see, create, confirm, check in/out, cancel | yes | yes | | |
| Record a payment received | yes | yes | | |
| Refund | yes | | | |
| Requests and complaints | all | all | service queue only | housekeeping and faults only |
| Housekeeping board | yes | yes | | yes |
| Apartments: rates, closures, blocked dates | yes | | | |
| Team, settings, activity log | yes | | | |

Service staff see a guest's first name and apartment only. Housekeeping see no guest names, contacts or money. Every action is checked again on the server, so hiding a menu item is never the only protection. The matrix lives in `src/lib/permissions.ts`.

## Changing the apartments

All guest-facing apartment content is in one file: `src/content/units.ts`. Property facts are in `src/content/property.ts`. Rates, capacity, minimum stay and closures are edited by the owner in the back office under **Apartments**.

The three apartments in the file today (Casa Trevi, Casa Parioli, Attico Salaria) are **samples** (`verified: false`): invented names, details and addresses, illustrated with stock photographs from `public/photos/sample/` (sources in its `CREDITS.md`). They are hidden from the public site unless `DEMO_MODE=1` or `SHOW_PLACEHOLDER_UNITS=1`, and every page that shows them says they are samples. To publish a real apartment, fill in its entry from confirmed facts, add its photographs under `public/photos/`, and set `verified: true`.

"Step inside" is art-directed per apartment in the same file: three stills (door, interior, view or strongest feature), each with its own crop focus and caption, and an optional short video.

## Booking

Dates are chosen in a calendar that strikes out nights already taken for the apartment. A guest books with a name and an email: the guest account is opened automatically, they stay signed in on that device, and they are invited to choose a password afterwards (or can choose one while booking).

## Payments

Online payment uses Stripe's hosted Checkout page. Card details never touch this application. The payment methods offered (cards, Apple Pay, Google Pay, PayPal, Klarna, bank debit and so on) are whichever ones are switched on in the Stripe dashboard, so adding a method needs no code change.

1. Set `STRIPE_SECRET_KEY`.
2. In Stripe, add a webhook pointing to `https://YOUR-DOMAIN/api/stripe/webhook` for these events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `refund.created`, `refund.updated`.
3. Set `STRIPE_WEBHOOK_SECRET` to that webhook's signing secret.

Without Stripe keys, online payment is simply not offered. The owner can also switch on bank transfer (with IBAN) and payment at the property under **Settings**. A reservation is only shown as confirmed once money has actually arrived or a member of staff has confirmed it; nothing is simulated.

## On Vercel

The repository also holds a Jekyll blog at its root, so this app is **its own Vercel project** (`el-even`) with **Root Directory** set to `el-even`. Each deployment runs the `vercel-build` script: apply database migrations, seed, build.

The database is a Neon PostgreSQL database attached to the project through Vercel, which supplies `DATABASE_URL` and `DATABASE_URL_UNPOOLED` automatically.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Set by the Neon integration |
| `DEMO_MODE` | `1` while the site is a demonstration (see below). Remove to go live. |
| `APP_URL` | The public address, used in emails and payment return links. Defaults to the Vercel production address. |
| `SEED_OWNER_EMAIL`, `SEED_OWNER_PASSWORD`, `SEED_OWNER_NAME` | The first real owner account |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Online payment |
| `RESEND_API_KEY`, `EMAIL_FROM` | Email delivery. Without them, messages are stored (owner: **Activity**) but not sent. |

### Demonstration mode

With `DEMO_MODE=1` the placeholder apartments are visible, the sample accounts above exist, every page carries a banner saying so, and search engines are told not to index the site. It is for showing the site around before launch.

To go live: supply the real apartments, set the owner variables, remove `DEMO_MODE` and `SHOW_PLACEHOLDER_UNITS`, and redeploy. The seed step then switches the sample accounts off. Sample reservations made during the demonstration stay in the database until deleted, so starting the live site on a fresh database is cleaner.

## Checks

```bash
npm run lint
```

```bash
npm run typecheck
```

```bash
npm test
```

```bash
npm run test:e2e
```

Both test commands need a local PostgreSQL server (defaults: databases `el_even_test` and `el_even_e2e` on `localhost`, user and password `postgres`; override with `TEST_DATABASE_URL` and `E2E_DATABASE_URL`). They empty those databases on every run and refuse to touch a database that is not local.

`npm test` covers pricing, dates, permissions, availability (including simultaneous requests for the same nights), holds, the reservation lifecycle and payment-event handling. `npm run test:e2e` builds the app, starts it on port 3200 with a fresh database, and drives a real browser through every public route, booking, each staff role, the guest account, keyboard and reduced-motion behaviour, and phone and tablet layouts.

## Before launch

The owner's dashboard shows this list too (`launchBlockers` in `src/content/property.ts`).

- **Inventory**: el-even.com lists no individual apartments yet. Names, sizes, beds, capacity, views and amenities are needed for each one.
- **Photography**: the property's own photographs for the home page and for each apartment (door, interior, view or strongest feature, plus a gallery). Everything in `public/photos/sample/` is stock photography of other places.
- **Rates**: nightly rates, minimum stays, tourist tax and any cleaning fee.
- **Payments**: a Stripe account for the operating company, with the webhook above.
- **Addresses**: real guest-facing addresses. The addresses and map pins shown now are samples.
- **Policies**: cancellation terms, check-in and check-out times, house rules.
- **Legal**: VAT number, CIN codes, and a review of the privacy notice now that the site holds guest accounts and reservations.
- **Email**: a sending domain so confirmations and password resets are delivered.
- **Phone**: a guest contact number.
- **Italian**: the site is in English only, as el-even.com is today.

## Layout

```
src/content/     apartments and property facts (edit here)
src/app/(site)/  public pages, booking, guest account
src/app/staff/   back office
src/actions/     server actions (each one checks the caller's role)
src/lib/         booking engine, payments, sign-in, permissions, email
src/db/          schema, migrations runner, seed
drizzle/         generated SQL migrations
tests/  e2e/     unit and browser checks
```
