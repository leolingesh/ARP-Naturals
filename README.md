# ARP Naturals

A React and Vite storefront for R. A. Aruna’s handmade soaps and herbal hair oil. The shop enters the courier charge in Orders. Customers verify the recipient before opening a UPI app or scanning the QR in My orders. Customers can review a saved bill, download a PDF, and open the shop chat with an itemized order.

## Run locally

Use Node.js 22.12 or later. Open a terminal in the folder containing package.json.

```sh
npm ci
npm run dev
```

## Production build

```sh
npm run lint
npm run build
npm run preview
```

The generated dist folder contains the production build. To deploy the source on Vercel, use the Vite preset, the build command npm run build, and dist for the output directory. The included vercel.json supports direct product links. For another static host, configure an index.html fallback for client-side routes.

## Shop settings

1. In the store's Supabase project, for a **new database only**, run `supabase/store.sql`, `supabase/fulfilment.sql`, `supabase/reviews.sql`, `supabase/dispatch.sql`, `supabase/admin_mfa.sql` and `supabase/private_store.sql` in that order in SQL Editor. For an existing project, apply only missing migrations, in order, after a backup and staging checks. Run each migration in a transaction. Keep arp_private outside the Data API. Never re-seed existing inventory. It creates the catalog, immutable bill snapshots, row policies and atomic checkout procedure. Opening inventory starts at zero.
2. In Authentication, enable email/password and new-user signups. Set Site URL to the Vercel production URL for confirmation links. Create and verify the owner's account.
3. In SQL Editor, substitute the verified owner's **Auth user UUID** in the SQL below. Sign out and back in to refresh the owner's session.

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"store_role":"admin"}'::jsonb
   where id = '<owner-auth-user-uuid>'::uuid;
   ```

4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project's URL and public anon/publishable key in Vercel. Use .env.local for local development. Build again after setting these values.
5. Open /admin, choose Products and stock, and enter physical quantities. Test a customer signup, order, PDF and status update on the preview before promoting to production. The admin can add a product with an image URL or a path in public/.
6. Customers open /account for their bills. Checkout saves the order and deducts stock before the customer opens WhatsApp. Enter the courier charge in Delivery & payment. Verify the actual bank credit before recording Paid and dispatching. Refunded only records a refund already issued. Older WhatsApp chats are outside the new order history.

## Handover checks

- Confirm the store WhatsApp destination in Vercel and the UPI recipient in src/lib/upi.js with the owner. Confirm current prices, physical inventory and all four customer information pages.
- Choose Missing photos in Products and stock. Select Edit, upload the correct image and save the product. Add the correct images when supplied. Never infer a product from its colour.
- Configure Auth redirect URLs for the production domain, including /account for password recovery. Test a verified customer and a separate owner account. Enable an authenticator from the owner account.
- Test with an approved order. Compare the saved reference, courier charge, WhatsApp summary, PDF and QR. Long chat drafts use a short reference. The bill remains available in My orders. Confirm the customer actually taps Send.
- Review admin and hosting access with the owner. Transfer ownership through provider invitations. Keep passwords, OTPs and secret keys out of source control.
- Vercel builds the frontend only. Check the dispatch migration in Supabase separately. Roll back the frontend using the last known good Vercel deployment if required.

## Administrator sign-in

After private_store.sql, update privileged implementations only in arp_private. Public RPCs run as the caller. Only a confirmed admin with a live session and a verified authenticator can manage orders or inventory. The owner must personally complete first enrollment at /admin on a trusted device and retain access to the authenticator. Never share its QR or codes. If the device is lost, use the project administrator's identity recovery process.

Allow the production /account and /account?next=checkout redirect URLs in Supabase Auth. Open confirmation and recovery emails in the browser that requested them. Request a fresh link after upgrading. Configure email confirmation, the provider's password minimum, leaked password protection where available, SMTP and rate limits in Auth settings. The 12-character form minimum is separate from provider settings.
