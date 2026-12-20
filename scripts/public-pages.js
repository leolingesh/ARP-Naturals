import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { PRODUCTS } from '../src/data/products.js';
import { pages, originalOrigin } from '../src/data/seo.js';


const origin = process.env.VITE_STORE_HOST === 'arpnaturals.online' ? 'https://arpnaturals.online' : originalOrigin;
for (const file of ['dist/index.html', 'dist/sitemap.xml', 'dist/robots.txt']) {
  const source = readFileSync(file, 'utf8');
  writeFileSync(file, source.replaceAll(originalOrigin, origin));
}
const template = readFileSync('dist/index.html', 'utf8');
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const urls = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]));
const escape = s => s.replaceAll('&', '&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');

// Keep the SPA fallback separate so account and checkout never inherit the home canonical.
writeFileSync('dist/shell.html', template);
mkdirSync('dist/product', { recursive: true });
function emit(path, title, product) {
  const url = origin + path;
  if (!urls.delete(url)) throw Error('Missing sitemap URL ' + url);
  const name = escape(title) + ' | ARP Naturals';
  let html = template.replace(/<title>.*?<\/title>/, () =>
    '<title>' + name + '</title>\n    <link rel="canonical" href="' + url + '" />\n    <meta property="og:url" content="' + url + '" />'
  ).replace(/((?:property="og:title"|name="twitter:title") content=")[^"]*/g, (_, prefix) => prefix + name);
  if (product) {
    const summary = escape(product.name + ' · ' + product.category + '. View product photos, ingredients and ordering details from ARP Naturals.');
    html = html.replace(/((?:name="description"|property="og:description"|name="twitter:description")\s+content=")[^"]*/g, (_, prefix) => prefix + summary)
      .replace(/((?:property="og:image"|name="twitter:image") content=")[^"]*/g, (_, prefix) => prefix + origin + product.image);
  }
  writeFileSync('dist' + (path === '/' ? '/index' : path) + '.html', html);
}
for (const [path, title] of Object.entries(pages)) emit(path, title);
for (const product of PRODUCTS) emit('/product/' + product.id, product.name, product);
if (urls.size) throw Error('Unmapped sitemap URLs ' + [...urls].join(', '));
