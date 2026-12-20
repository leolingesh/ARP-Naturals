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

// Square app icons with padding around the original emblem.
const {default: {PNG}}=await import('pngjs');
const logo=PNG.sync.read(readFileSync('public/images/brand/logo_emblem.png'));
for(const size of [192,512]){
  const icon=new PNG({width:size,height:size});
  const scale=size*.9/Math.max(logo.width,logo.height);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=Math.floor((x-size/2)/scale+logo.width/2);
    const v=Math.floor((y-size/2)/scale+logo.height/2);
    const i=(v*logo.width+u)*4;
    const alpha=u>=0&&v>=0&&u<logo.width&&v<logo.height?logo.data[i+3]/255:0;
    const j=(y*size+x)*4;
    for(let k=0;k<3;k++)icon.data[j+k]=Math.round([250,247,242][k]*(1-alpha)+(alpha?logo.data[i+k]*alpha:0));
    icon.data[j+3]=255;
  }
  writeFileSync('dist/arp-'+size+'.png',PNG.sync.write(icon));
}
