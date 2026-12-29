// keeps the app usable without signal: newest version when online, saved copy when not
const C='fiskeguide-3',FISH='cod pollack saithe mackerel haddock ling tusk halibut seatrout trout perch pike walleye bass sunfish crappie catfish salmon'.split(' ');
const SHELL=['./','index.html','icon.png','manifest.webmanifest',...FISH.flatMap(f=>[`fish/${f}.jpg`,`fish/${f}-s.jpg`])];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fiskeguide-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),own=u.origin===location.origin,pic=own&&/\/fish\/[\w-]+\.jpg$/.test(u.pathname),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
if(e.request.method!=='GET'||!(own||font))return;
const net=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r});
e.respondWith(font||pic?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))))});
