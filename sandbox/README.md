# ARP Naturals checkout lab

Local simulation only. Use fictional customer details. All users of the same local process can see and change every demo order. The Admin tab is a role switch with no authentication. Never expose this server or connect its simulation actions to real orders. Production Vite builds do not include this entry.

Run from the repository root with Node 24.

```sh
npm ci
npm ci --prefix sandbox
node --test tests/*.test.* sandbox/demo.test.mjs
node sandbox/server.mjs
```

Open http://127.0.0.1:4190/sandbox/ in two tabs. Use Admin in one and Checkout in the other. Enable alerts in Admin to hear a tone and optionally see browser notifications while the page stays open. Server restart clears orders.

For a standalone review, run `node sandbox/offline.mjs`. Open the resulting ARP-Checkout-Demo.html in the parent directory. Use one tab and switch roles. Reload clears the simulation.

## Acceptance run

1. Place the sample order for two ₹100 papaya soaps. Check that payment is blocked until confirmation.
2. In Admin confirm ₹50 courier. In My orders choose Pay by UPI, simulate failure, retry, then simulate success.
3. Download the PDF in either view. Verify a single ₹250 collection and matching order reference. Cancel within 48 hours, simulate refund in Admin and check that net collected returns to zero.
4. Try 10 bars for the ₹60 estimate. Oils and weights above 1 kg need a manual quote. All estimates require shop approval.

## Before live use

- Confirm packaging, distances, heavier shipments and cancellation/refund cutoffs. The draft treats two days as 48 hours from order and three days as the refund target from cancellation.
- Wire into the existing authenticated admin and guest-order backend using durable transactions, unique payment references, per-order access checks and a notification outbox. Keep demo endpoints completely separate.
- paytm.mjs is a server-only staging adapter tested with signed fixtures. Configure merchant staging access and HTTPS callback separately. Implement hosted checkout and reconcile callbacks/timeouts against signed provider status. Never accept browser success as proof. Test real staging before enabling production.
- notifications.mjs accepts an injected mail sender and trusted Web Push subscription. Configure verified sender, recipient, persistent VAPID keys, authenticated subscription storage and retries. The demo only previews events. Test mobile delivery on real devices.
- No live collections, settlements, refunds or external messages. Test these independently with merchant approval. The existing WhatsApp checkout remains unchanged.

## Storefront preview (separate from offline demo)

Use a disposable Supabase project with guest tracking and sales schema. Run supabase/paytm_preview.sql there only. Never use production customer data. For local transaction tests install @electric-sql/pglite@0.6.4 with npm install --no-save --prefix sandbox and run node sandbox/database-check.mjs from root.

For Cloudflare Pages preview enable nodejs_compat and install both root and sandbox dependencies. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for that test database and VITE_PAYTM_PREVIEW=true at build time. Bind TEST_DB_URL (same project), TEST_DB_SECRET (service role), TEST_MID, TEST_MERCHANT_KEY and TEST_ORIGIN (exact preview HTTPS origin without trailing slash) server-side only. Use Paytm staging credentials. Register the preview callback /api/payment?return. Never expose secrets to Vite.

Send a fictional order through the existing test order flow with an isolated test WhatsApp destination. Confirm delivery in the admin view. My Orders opens Paytm hosted staging checkout. Returning to My Orders or clicking Check status triggers server verification. If a request times out, reconcile with Paytm first. Unknown payments intentionally remain locked, including interrupted initiation. No background reconciliation yet. Do not publish until unattended reconciliation, provider tests and recovery procedures are ready.

Optional separate scheduled Worker sandbox/mail-worker.mjs drains the test outbox. Bind the same test database credentials plus RESEND_KEY, TEST_MAIL_FROM and TEST_MAIL_TO. Use a verified sender and an authorized test inbox. Schedule every minute. This does not configure background phone notifications. Admin sound works only while the queue page is open and refreshing. Cancellation requests use WhatsApp and staff must confirm cancellation and refund separately.
