# ARP Naturals

Customers enter their name, mobile number, full delivery address and PIN code without signing in. Details stay in page memory until included in a locally generated PNG or PDF. Customers review an itemized bill before sending it in WhatsApp. Each preview has a local reference, with a tap to copy the PNG and open the shop chat. Paste and send in WhatsApp, or download and attach the PNG or PDF. The reference does not reserve stock or prove payment. The shop confirms availability, shipping and payment directly in the chat. No customer login or on-site payment is needed.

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

Build for Netlify with VITE_STORE_HOST=arpnaturals.online. Publish dist with the headers and SPA fallback from netlify.toml. Deploy changes to Netlify separately from GitHub pushes.

## Shop settings

1. In the store's Supabase project, for a **new database only**, run `supabase/store.sql`, `supabase/fulfilment.sql`, `supabase/reviews.sql`, `supabase/dispatch.sql`, `supabase/admin_mfa.sql` `supabase/private_store.sql` and `supabase/whatsapp_only.sql` in that order in SQL Editor. For an existing project, apply only missing migrations, in order, after a backup and staging checks. Run each migration in a transaction. Keep arp_private outside the Data API. Never re-seed existing inventory. It creates the catalog, immutable bill snapshots, row policies and atomic checkout procedure. Opening inventory starts at zero.
2. Provision the owner through the Supabase dashboard. Keep email/password available for the owner. Disable public signups. Use https://arpnaturals.online as Site URL.
3. In SQL Editor, substitute the verified owner's **Auth user UUID** in the SQL below. Sign out and back in to refresh the owner's session.

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"store_role":"admin"}'::jsonb
   where id = '<owner-auth-user-uuid>'::uuid;
   ```

4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project's URL and public anon/publishable key in the build environment. Use .env.local for local development. Build again after setting these values.
5. Open /admin and set actual stock. Update stock manually after confirmed WhatsApp sales.
6. Past orders and sales reports cover historical website orders only. Verify the amount received in the bank before dispatch.

## Handover checks

- Confirm the WhatsApp destination and physical inventory with the owner.
- Choose Missing photos in Products and stock. Select Edit, upload the correct image and save the product. Add the correct images when supplied. Never infer a product from its colour.
- Keep /account for administrator password recovery. Test administrator verification.
- Check image-only sharing in both languages. Large bills have numbered PNG pages. On unsupported devices, download the images and attach them in the shop chat.
- Review admin and hosting access with the owner. Transfer ownership through provider invitations. Keep passwords, OTPs and secret keys out of source control.
- To roll back use the last working Netlify deployment. Older checkout code requires an explicit database rollback.

## Administrator sign-in

After private_store.sql, update privileged implementations only in arp_private. Public RPCs run as the caller. Only a confirmed admin with a live session and a verified authenticator can manage orders or inventory. The owner must personally complete first enrollment at /admin on a trusted device and retain access to the authenticator. Never share its QR or codes. If the device is lost, use the project administrator's identity recovery process.

Allow the production /account redirect URLs in Supabase Auth. Open confirmation and recovery emails in the browser that requested them. Request a fresh link after upgrading. Configure email confirmation, the provider's password minimum, leaked password protection where available, SMTP and rate limits in Auth settings. The 12-character form minimum is separate from provider settings.
