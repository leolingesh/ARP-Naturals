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

// Frame the existing artwork inside a circular, gold-edged app mark.
const {default: {PNG}}=await import('pngjs');
const logo=PNG.sync.read(readFileSync('public/images/brand/logo_emblem.png'));
for(const size of [192,512]){
  const icon=new PNG({width:size,height:size});
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const dx=(x+.5)/size-.5,dy=(y+.5)/size-.5;
    const r=Math.hypot(dx,dy);
    const u=Math.floor(220+dx*508),v=Math.floor(191+dy*508);
    const i=(v*logo.width+u)*4,j=(y*size+x)*4;
    const gold=[234,205,143];
    const base=r>.474?[16,59,49]:r>.467?gold:r>.453?[16,59,49]:r>.44?gold:[248,235,213];
    // Blend the photo edges into the ivory disc, leaving the lettering intact.
    const fade=Math.max(0,Math.min(1,(375-v)/8,v/16,u/28,(440-u)/28,(.44-r)*190));
    for(let k=0;k<3;k++)icon.data[j+k]=Math.round(base[k]*(1-fade)+(fade?logo.data[i+k]*fade:0));
    icon.data[j+3]=255;
  }
  const png=PNG.sync.write(icon);
  writeFileSync('dist/botanical-'+size+'.png',png);
  writeFileSync('dist/arp-'+size+'.png',png);
}
