# El-Even

The website, booking engine, guest accounts and back office for El-Even (one house in Rome, with all its rooms under one roof, [el-even.com](https://el-even.com/)).

One Next.js application with three parts:

| Part | Address | Who uses it |
| --- | --- | --- |
| Public site | `/`, `/rooms`, `/about`, `/location`, `/contact`, `/policies`, `/privacy`, `/book` | Anyone |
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
| Rooms: rates, closures, blocked dates | yes | | | |
| Team, settings, activity log | yes | | | |

Service staff see a guest's first name and room only. Housekeeping see no guest names, contacts or money. Every action is checked again on the server, so hiding a menu item is never the only protection. The matrix lives in `src/lib/permissions.ts`.

## Changing the house and its rooms

El-Even is one house at one address, and every room is inside it. The rooms are in one file, `src/content/units.ts` (each with its floor, so the drawing of the house on the home page can place it). The house itself is in `src/content/house.ts`: its address and map position, the story told on the home page (prologue, the door, the shared rooms, a day in the house) and the real places nearby shown on the map. Verified property facts are in `src/content/property.ts`. Rates, capacity, minimum stay and closures are edited by the owner in the back office under **Rooms & rates**.

The four rooms in the file today (Il Giardino, Piano Nobile, La Loggia, L’Altana) and the house around them are **samples** (`verified: false`): invented names, details, story and street address, illustrated with stock photographs from `public/photos/sample/` (sources in its `CREDITS.md`). They are hidden from the public site unless `DEMO_MODE=1` or `SHOW_PLACEHOLDER_UNITS=1`, and every page that shows them says they are samples. To publish a real room, fill in its entry from confirmed facts, add its photographs under `public/photos/`, and set `verified: true`; do the same for the house in `house.ts`. Without a published house the home page falls back to the verified facts only.

The map on `/location` is drawn with Leaflet on OpenStreetMap tiles. Old `/apartments` addresses redirect to `/rooms`.

On the home page the house is a drawing that opens floor by floor (`src/components/house-explorer.tsx`; the façade is drawn in `house-drawing.tsx`, the inside of each room in `house-rooms.tsx`, by its `slug`). A room without a drawing of its own gets a plain bedroom. Pressing a floor opens the visit (`house-tour.tsx`): dragging sideways looks around the room, scrolling up and down takes the stairs, and the phone's back button leaves. A room's place in the drawing is its `level`; the photographs of the visit, and the one line of story that goes with each, are its `tour`. The shared rooms come from `house.story.shared`.

"Step inside" is art-directed per room in the same file: three stills (door, interior, view or strongest feature), each with its own crop focus and caption, and an optional short video.

## Languages

The guest site and the back office are available in English, Italian, German, French and Spanish. The switcher is in the header, in the footer, in the phone menu and in the back-office sidebar.

- **Which language a visitor gets.** Their own choice, kept in a cookie (`ee_locale`) for a year. Without a choice, signed-in staff get the house language (Italian, `HOUSE_LOCALE` in `src/i18n/config.ts`) and everyone else gets the best match for their browser's language, falling back to English.
- **One address per page.** The language is not part of the URL, so there are no per-language addresses and no `hreflang` links for search engines. If the site should rank separately in each language, move the language into the path (`/it/rooms`) before launch.
- **Emails.** A guest's emails are written in the language they booked or wrote in (stored on the reservation and on the request). Alerts to the team are written in the house language.
- **What staff type stays as typed.** Notes, replies, request subjects and messages are not translated.

Where the words live:

| What | Where |
| --- | --- |
| Interface text, one file per area and language | `src/i18n/messages/<language>/<area>.ts` (English is the original and defines the keys) |
| The rooms, the house and the property facts | English in `src/content/*.ts`; other languages in `src/content/translations/<file>.<language>.ts`, text only, lists in the same order |
| Dates, prices, plurals | `src/i18n/format.ts` |
| Error messages from the booking engine | codes in `src/lib/errors.ts`, sentences in `messages/<language>/errors.ts` |

After changing any text, run:

```bash
npx tsx scripts/check-i18n.ts
```

It lists keys missing in a language, placeholders that differ from the English, and content left untranslated. `npm test` fails if a language is missing a key.

To add a language: add its code to `LOCALES`, `LOCALE_NAMES` and `INTL_TAG` in `src/i18n/config.ts`, copy `src/i18n/messages/en` to a new folder and translate it, register it in `src/i18n/messages/index.ts`, and add the three files under `src/content/translations/`.

The Italian, German, French and Spanish texts have not been read by native speakers yet; see **Before launch**.

## Booking

Dates are chosen in a calendar that strikes out nights already taken for the room, and the total is shown as soon as the dates are chosen. On the last step the guest can say when they expect to arrive and what the occasion is; both reach the back office with the guest's note, together with the language the guest booked in. A guest books with a name and an email: the guest account is opened automatically, they stay signed in on that device, and they are invited to choose a password afterwards (or can choose one while booking).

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

With `DEMO_MODE=1` the sample house and rooms are visible, the sample accounts above exist, pages that show them say they are samples, and search engines are told not to index the site. It is for showing the site around before launch.

To go live: supply the real house and rooms, set the owner variables, remove `DEMO_MODE` and `SHOW_PLACEHOLDER_UNITS`, and redeploy. The seed step then switches the sample accounts off. Sample reservations made during the demonstration stay in the database until deleted, so starting the live site on a fresh database is cleaner.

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

- **Inventory**: el-even.com lists no individual rooms yet. Names, floors, sizes, beds, capacity, views and amenities are needed for each one.
- **Photography**: the property's own photographs for the house (street front, hall, shared rooms) and for each room (door, interior, view or strongest feature, plus a gallery). Everything in `public/photos/sample/` is stock photography of other places.
- **Rates**: nightly rates, minimum stays, tourist tax and any cleaning fee.
- **Payments**: a Stripe account for the operating company, with the webhook above.
- **The house**: its real guest-facing address and its own story. The address, the map pin and the story told on the home page are samples.
- **Policies**: cancellation terms, check-in and check-out times, house rules.
- **Legal**: VAT number, CIN codes, and a review of the privacy notice now that the site holds guest accounts and reservations.
- **Email**: a sending domain so confirmations and password resets are delivered.
- **Phone**: a guest contact number.
- **Translations**: the Italian, German, French and Spanish texts need reading by a native speaker of each language, the privacy notice and the policies first.

## Layout

```
src/content/     the house, its rooms and property facts (edit here), with their translations
src/i18n/        languages: interface text, formats, language choice
src/app/(site)/  public pages, booking, guest account
src/app/staff/   back office
src/actions/     server actions (each one checks the caller's role)
src/lib/         booking engine, payments, sign-in, permissions, email
src/db/          schema, migrations runner, seed
drizzle/         generated SQL migrations
tests/  e2e/     unit and browser checks
```
