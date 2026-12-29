// Network first, so a new tab shows up at once; whatever was opened before still works offline.
// GitHub Pages lets browsers keep files for 10 minutes. Always asking again (no-cache) avoids showing an old version after an update.
const C='guitar-tabs-v3',CORE=['./','index.html','tab.html','body.html','style.css','library.css','library.js','names.js','viewer.js','draw.js','hold.js','app.js','tabs.json','manifest.webmanifest','icon.svg'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('guitar-tabs-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
  const key=u.pathname.endsWith('/tab.html')?u.origin+u.pathname:e.request;
  e.respondWith((async()=>{const c=await caches.open(C);if(font){const h=await c.match(key);if(h)return h}
    try{let r=await(font?fetch(e.request):fetch(e.request.url,{cache:'no-cache'}));
      if(!font&&r.ok){const h=new Headers(r.headers);h.set('cache-control','no-cache');r=new Response(r.body,{status:r.status,headers:h})}   // the page's own memory cache must ask again too
      if(r.ok||r.type==='opaque')c.put(key,r.clone());return r}catch(x){const h=await c.match(key);if(h)return h;throw x}})())});
