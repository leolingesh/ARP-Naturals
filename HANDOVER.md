# ARP Naturals | WhatsApp release

Website https://arpnaturals.online  
Admin https://arpnaturals.online/admin/login

## Owner routine
Sign in with the shop account and complete verification on a private device. Open Orders and enable sound while this tab is active. Compare the WhatsApp bill reference, delivery address and items. Confirm courier charges before sharing the total. Estimates use product weight only. Quote oil, mixed or larger parcels manually.

Check the credit in the shop bank account before marking payment received. Never rely on a screenshot alone. Payment received updates Sales. Avoid duplicate manual entries. Enter dispatch details, mark shipped, then delivered. Customers should keep their original browser data for My Orders and paid PDF receipts.

Check WhatsApp cancellation requests against the order date within 48 hours. Handle the actual refund separately, target three days after approval, and only mark refunded after confirming the transfer. This build does not transfer money.

## Developer
Use Node 24 and npm ci. Build with VITE_STORE_HOST=arpnaturals.online, VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from the shop project's public settings, VITE_PAYTM_PREVIEW=false. Run npm run lint, node --test tests/*.test.* and npm run build. Never use privileged keys in Vite. The existing shop database already has supabase/customer_receipt.sql installed. Do not reapply historical migrations. The archive excludes credentials, user files, databases and node_modules.

Deploy the contents of ARP-WhatsApp-Release.zip only to the existing Cloudflare Pages project for arpnaturals.online. Keep its DNS and domains. Verify shop and admin login after publishing. Use the previous successful deployment for rollback.

## Online payments remain separate
Test code is at https://github.com/leolingesh/ARP-Naturals/tree/feature/payment-sandbox. Never run the preview SQL against live sales. Check the merchant review at https://dashboard.paytmpayments.com/. Use isolated staging credentials and database. Test hosted checkout, cancellations, interrupted payment recovery, retries and settlement before production. Implement independent server reconciliation, secure secrets and production endpoints before enabling real payments. Email and background push require configured senders and device testing. Never share credentials or OTP in chat.
