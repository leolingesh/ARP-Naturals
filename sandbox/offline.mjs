// Build a portable, network-free simulation for review. No server or credentials.
import { build } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { PRODUCTS } from '../src/data/products.js';
const pictures = Object.fromEntries(
  PRODUCTS.filter((p) => p.price > 0).map(({ image }) => [
    image,
    'data:image/webp;base64,' + readFileSync('public' + image, 'base64'),
  ]),
);
const [result] = await build({
  configFile: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    write: false,
    lib: { entry: 'sandbox/app.jsx', name: 'ArpDemo', formats: ['iife'] },
    minify: true,
  },
  plugins: [
    {
      enforce: 'pre',
      name: 'local-simulation',
      transform(code, id) {
        if (id.endsWith('/sandbox/app.jsx'))
          return (
            `
 import {shop} from './orders.mjs'
 const demo=shop()
 const pictures=${JSON.stringify(pictures)}
 async function simulate(path,request){
 demo.run(JSON.parse(request.body))
 return {ok:true,json:()=>structuredClone({orders:demo.orders,events:demo.events})}
 }
 ` +
            code
              .replace('await fetch(', 'await simulate(')
              .replace('src={i.image}', 'src={pictures[i.image]}')
              .replace(
                "if(!('Notification'",
                "if(location.protocol==='file:'||!('Notification'",
              )
          );
      },
    },
  ],
});
const js = result.output.find((f) => f.type === 'chunk').code;
const css = result.output.find((f) => f.fileName.endsWith('.css')).source;
writeFileSync(
  '../ARP-Checkout-Demo.html',
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'"><title>ARP Naturals • Offline demo</title><style>body{margin:0}${css}</style><div id="root"></div><script>${js.replaceAll(/<\/script/gi, '<\\/script')}</script></html>`,
);
