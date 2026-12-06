# ARP Naturals

A React and Vite storefront for R. A. Aruna’s handmade soaps and herbal hair oil. The shop confirms courier charges and sends its UPI QR through WhatsApp. Customers can review or edit a receipt, download a PDF, and open the shop chat with an itemized order.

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

- Product names, prices and sizes live in src/data/products.js. Photo mappings and galleries live in src/config/images.js. Original client media and rate references are included in images and reference.
- Guest checkout works with the shop number already configured in src/config/whatsapp.js. To override the number, set VITE_ARP_WHATSAPP_NUMBER when building.
- Owner login requires the existing Supabase setup. Copy .env.example to .env.local and supply the project's public VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY if enabling admin login.
- The bag is saved in local storage. Delivery details and the current receipt are saved in session storage so a customer can edit or retry. WhatsApp opens with a draft. The customer taps Send and the shop confirms the order.
- Before public launch, the owner should confirm the shipping, refund, privacy and terms drafts, the production domain in public/sitemap.xml and public/robots.txt, and the Neem and Manjistha photo assignments. These two listings use the existing placeholder until their supplied photos can be distinguished.
