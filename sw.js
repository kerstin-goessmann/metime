const C='metime-v3',F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','sync.js','config.js',...['app','auth','firestore'].map(n=>'https://www.gstatic.com/firebasejs/13.4.0/firebase-'+n+'.js')];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||(u.origin!==location.origin&&!/(gstatic|fonts\.googleapis)\.com$/.test(u.host)))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
