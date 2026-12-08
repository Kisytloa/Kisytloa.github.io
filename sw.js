/* Grimoire Aion 2 : réseau d'abord, copie locale si hors ligne.
   Ne touche qu'aux fichiers du hub (pas aux guides /LudraAion2/ et /CorrodedAion2/). */
const C='grimoire-v1';
const CORE=['./','data/raids.json','data/ludra.json','data/corroded.json','data/glossaire.json',
 'data/en/raids.json','data/en/ludra.json','data/en/corroded.json','data/en/glossaire.json',
 'img/hero-atreia.webp','img/l-cover.webp','img/c-cover.webp','img/icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const mine=u=>u.origin===location.origin&&(u.pathname==='/'||/^\/(index\.html|data\/|img\/|favicon|manifest)/.test(u.pathname));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!mine(u))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
  .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
