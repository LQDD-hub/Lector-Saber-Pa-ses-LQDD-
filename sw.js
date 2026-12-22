const CACHE="lqdd-scanner-v30";
const FILES=["./","./index.html","./manifest.json","./aditivos.js?v=1","./nutrition.js?v=23","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(FILES.map(url=>new Request(new URL(url,self.registration.scope),{cache:"reload"})));
  await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const key of await caches.keys())if(key!==CACHE&&(key.startsWith("lqdd-scanner-")||key==="pais-v7"))await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET"||!req.url.startsWith(self.registration.scope))return;
  const url=new URL(req.url);
  const page=req.mode==="navigate"&&[self.registration.scope,new URL("index.html",self.registration.scope).href].includes(url.origin+url.pathname);
  if(!page&&!FILES.some(f=>new URL(f,self.registration.scope).href===req.url))return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE),key=page?"./index.html":req;
    try{
      const response=await fetch(req,{cache:"no-cache"});
      if(response.ok){await cache.put(key,response.clone()).catch(()=>{});return response}
      return (await cache.match(key))||response;
    }catch{ return (await cache.match(key))||Response.error() }
  })());
});
