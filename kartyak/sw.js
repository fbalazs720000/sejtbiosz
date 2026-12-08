const CACHE = "kartyak-v1";
const FILES = ["./","./index.html","./cards.json","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable.png"];

self.addEventListener("install", e=>{
  e.waitUntil((async()=>{
    const c = await caches.open(CACHE);
    await Promise.all(FILES.map(async url=>{
      try{
        const res = await fetch(url, {cache: "reload"});
        if(res && res.ok) await c.put(url, res);
      }catch(err){ /* offline telepítés: majd a fetch pótolja */ }
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(
    ks.filter(k=>k!==CACHE && k.startsWith("kartyak-")).map(k=>caches.delete(k))
  )).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", e=>{
  if(e.request.method !== "GET") return;
  // hálózat-első: amíg van net, mindig a friss tartalom; offline a gyorsítótár
  e.respondWith(
    fetch(e.request).then(res=>{
      if(res && res.ok){
        const copy = res.clone();
        caches.open(CACHE).then(c=>c.put(e.request, copy)).catch(()=>{});
      }
      return res;
    }).catch(()=>caches.match(e.request).then(hit=>hit || caches.match("./index.html")))
  );
});
