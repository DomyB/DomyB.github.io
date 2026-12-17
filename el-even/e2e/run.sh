#!/usr/bin/env bash
# Full browser run-through against a production build and a fresh database.
# Usage: npm run test:e2e
set -euo pipefail
cd "$(dirname "$0")/.."

export DATABASE_URL="file:./data/e2e.db"
export APP_URL="http://localhost:3200"
export SHOW_PLACEHOLDER_UNITS=1
# Dummy Stripe values: no real payment page can open, which exercises the
# "payment page unavailable" path, while signed webhook events are still verified for real.
export STRIPE_SECRET_KEY="sk_test_e2e_not_a_real_key"
export STRIPE_WEBHOOK_SECRET="whsec_e2e_local_only"
export RESEND_API_KEY="" EMAIL_FROM=""

if curl -sf -o /dev/null http://localhost:3200/; then echo "Port 3200 is already in use. Stop that server first."; exit 1; fi
rm -f data/e2e.db data/e2e.db-shm data/e2e.db-wal
npx tsx src/db/migrate.ts
npx tsx src/db/seed.ts --demo
[ "${SKIP_BUILD:-0}" = "1" ] || npx next build
setsid node node_modules/next/dist/bin/next start -p 3200 >"${TMPDIR:-/tmp}/el-even-e2e-server.log" 2>&1 &
SERVER=$!
# The server runs in its own process group so that it and its workers stop together.
cleanup() {
  kill -- -"$SERVER" 2>/dev/null || true
  kill "$SERVER" 2>/dev/null || true
  fuser -k 3200/tcp >/dev/null 2>&1 || true
}
trap cleanup EXIT
for _ in $(seq 1 60); do curl -sf -o /dev/null http://localhost:3200/ && break; sleep 0.5; done
node e2e/smoke.cjs
