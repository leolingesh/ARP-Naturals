// No caching of orders, private pages, stock or prices.
self.addEventListener('fetch',event=>{
  const r=event.request;
  if(r.mode!=='navigate'||r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
  event.respondWith(fetch(r).catch(()=>new Response(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>ARP Naturals</title><style>body{background:#faf7f2;color:#234234;margin:16vh auto;padding:24px;text-align:center;font:18px/1.7 system-ui}a{color:inherit}</style><h1>ARP Naturals</h1><p>You’re offline. Reconnect to see current prices and stock.</p><p lang="ta">விலை மற்றும் இருப்பைப் பார்க்க இணைய இணைப்பைச் சரிபார்க்கவும்.</p><a href="">Try again · மீண்டும் முயற்சி</a>`,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});
