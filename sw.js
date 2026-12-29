// Network first, so a new tab shows up at once; whatever was opened before still works offline.
const C='guitar-tabs-v1',CORE=['./','index.html','tab.html','body.html','style.css','library.css','library.js','viewer.js','draw.js','app.js','tabs.json','manifest.webmanifest','icon-192.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('guitar-tabs-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
  const key=u.pathname.endsWith('/tab.html')?u.origin+u.pathname:e.request;
  e.respondWith((async()=>{const c=await caches.open(C);if(font){const h=await c.match(key);if(h)return h}
    try{const r=await fetch(e.request);if(r.ok||r.type==='opaque')c.put(key,r.clone());return r}catch(x){const h=await c.match(key);if(h)return h;throw x}})())});
