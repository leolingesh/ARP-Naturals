# ARP Naturals

A React and Vite storefront for R. A. Aruna’s handmade soaps and herbal hair oil. The shop confirms courier charges and sends its UPI QR through WhatsApp. Customers can review a saved bill, download a PDF, and open the shop chat with an itemized order.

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

The bundled dist folder contains the production build. To deploy the source on Vercel, use the Vite preset, the build command npm run build, and dist for the output directory. The included vercel.json supports direct product links. For another static host, configure an index.html fallback for client-side routes.

## Shop settings

1. In the store's Supabase project, run `supabase/store.sql` once in SQL Editor. It creates the catalog, immutable bill snapshots, row policies and atomic checkout procedure. Opening inventory starts at zero.
2. In Authentication, enable email/password and new-user signups. Set Site URL to the Vercel production URL for confirmation links. Create and verify the owner's account.
3. In SQL Editor, substitute the verified owner's **Auth user UUID** in the SQL below. Sign out and back in to refresh the owner's session.

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"store_role":"admin"}'::jsonb
   where id = '<owner-auth-user-uuid>'::uuid;
   ```

4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project's URL and public anon/publishable key in Vercel. Use .env.local for local development. Build again after setting these values.
5. Open /admin, choose Products and stock, and enter physical quantities. Test a customer signup, order, PDF and status update on the preview before promoting to production. The admin can add a product with an image URL or a path in public/.
6. Customers open /account for their bills. Checkout saves the order and deducts stock before the customer opens WhatsApp. Courier charges and payment confirmation are handled by the shop via WhatsApp. Older WhatsApp chats are outside the new order history.

- Before public launch, the owner should confirm the shipping, refund, privacy and terms drafts, the production domain in public/sitemap.xml and public/robots.txt, and the Neem and Manjistha photo assignments. These two listings use the existing placeholder until their supplied photos can be distinguished.
