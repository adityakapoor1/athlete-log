// Athlete Log offline cache. Change VERSION whenever new files are uploaded.
const VERSION='athlete-log-v3';
const SHELL=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>Promise.all(SHELL.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>{if(!r.ok)throw new Error('fetch failed: '+u);return c.put(u,r)})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  e.respondWith((async()=>{
    const cache=await caches.open(VERSION);
    if(req.mode==='navigate'){
      // The page itself: newest copy when online, saved copy when offline or slow.
      const saved=await cache.match('./index.html');
      const fresh=fetch(new Request('./index.html',{cache:'no-store'})).then(r=>{if(r&&r.ok)cache.put('./index.html',r.clone());return r});
      if(!saved)return fresh;
      const slow=new Promise(res=>setTimeout(()=>res(saved),3000));
      return Promise.race([fresh.then(r=>r&&r.ok?r:saved).catch(()=>saved),slow]);
    }
    const hit=await cache.match(req);
    const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque'))cache.put(req,r.clone());return r}).catch(()=>hit);
    return hit||net;
  })());
});
