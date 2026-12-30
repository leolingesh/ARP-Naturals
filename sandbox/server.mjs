import { createServer } from 'node:http';
import { createServer as vite } from 'vite';
import { shop } from './orders.mjs';
import * as push from 'web-push';
const store = shop();
const keys = push.generateVAPIDKeys();
const origin = 'http://127.0.0.1:4190';
const dev = await vite({
  server: { middlewareMode: true, hmr: false, cors: false },
  appType: 'mpa',
});
createServer(async (req, res) => {
  if (req.headers.host !== '127.0.0.1:4190') {
    res.writeHead(403).end();
    return;
  }
  if (req.url !== '/demo-api') {
    dev.middlewares(req, res);
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  if (
    req.method !== 'POST' ||
    req.headers.origin !== origin ||
    req.headers['content-type'] !== 'application/json'
  ) {
    res.writeHead(403).end();
    return;
  }
  try {
    let raw = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 16384) throw Error('Too large');
    }
    store.run(JSON.parse(raw));
    res.end(JSON.stringify({ ...store, publicKey: keys.publicKey }));
  } catch (err) {
    res.writeHead(400).end(JSON.stringify({ error: err.message }));
  }
}).listen(4190, '127.0.0.1', () => console.log(origin + '/sandbox/'));
