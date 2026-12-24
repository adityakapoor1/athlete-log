// Athlete Log offline cache. Bump VERSION when you upload new files.
const VERSION='athlete-log-2026-12-24b';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  e.respondWith((async()=>{
    const cache=await caches.open(VERSION);
    const hit=await cache.match(req)||(req.mode==='navigate'?await cache.match('./index.html'):undefined);
    const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque'))cache.put(req,r.clone());return r}).catch(()=>hit);
    return hit||net;
  })());
});
