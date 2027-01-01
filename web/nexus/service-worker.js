/* NEXUS 2027 offline-first PWA shell, network-first HTML so new GitHub deploys are visible. */
'use strict';
const PREFIX='nexus-2027-shell-',VERSION=PREFIX+'29.1';
const ROOT=new URL('./',self.registration.scope);
const CORE=['./','index.html','nexus-original-2027.css','nexus-original-2027.js','nexus-original-globe-2027.js','nexus-desktop-2027.css','nexus-desktop-2027.js','manifest.webmanifest','assets/nexus-2027-icon.svg','assets/nexus-2027-192.png','assets/nexus-2027-512.png','assets/nexus-os-cover.svg','assets/nexus-connect-cover.svg','offline.html','2027-app.html','gradian-apps.js','gradian-app-theme.css','gradian-os.js','gradian-earth.js','gradian-studio.js','gradian-music.js','gradian-code.js','gradian-connect.js','nexus-admin-2027.html','nexus-admin-2027.js','nexus-auth-2027.js','gradian-earth-globe-3d.js'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(VERSION);
  const results=await Promise.allSettled(CORE.map(async path=>{
   const request=new Request(new URL(path,ROOT),{cache:'reload'});
   const response=await fetch(request);
   if(response.ok)await cache.put(request,response.clone());
  }));
  // Individual blocked third-party-dependent pages must not prevent installation.
  self.skipWaiting()
 })())
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(n=>n.startsWith(PREFIX)&&n!==VERSION).map(n=>caches.delete(n)));
  await self.clients.claim()
 })())
});
function sameOrigin(request){return new URL(request.url).origin===ROOT.origin}
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!sameOrigin(req))return;
 const url=new URL(req.url);
 if(url.pathname.endsWith('/service-worker.js'))return;
 if(req.mode==='navigate'||req.destination==='document'){
  event.respondWith((async()=>{
   const cache=await caches.open(VERSION);
   try{
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),7000);
    try{
     const fresh=await fetch(req,{signal:controller.signal});
     if(fresh.ok){await cache.put(req,fresh.clone());return fresh}
     const backup=await cache.match(req,{ignoreSearch:true});
     return backup||fresh;
    }finally{clearTimeout(timeout)}
   }catch{
    return (await cache.match(req,{ignoreSearch:true}))||
      (await cache.match(new URL('offline.html',ROOT)))||
      new Response('NEXUS 2027 çevrimdışı.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})
   }
  })());return
 }
 const extension=url.pathname.split('.').pop();
 if(['css','js','svg','png','json','webmanifest','woff2'].includes(extension)){
  event.respondWith((async()=>{
   const cache=await caches.open(VERSION);
   const cached=await cache.match(req);
   const refresh=fetch(req).then(res=>{if(res.ok)cache.put(req,res.clone());return res}).catch(()=>null);
   if(cached){event.waitUntil(refresh);return cached}
   return (await refresh)||new Response('Asset not available',{status:503})
  })())
 }
});
self.addEventListener('message',event=>{
 if(event.data?.type==='NX_CHECK_VERSION')event.source?.postMessage({type:'NX_VERSION',version:VERSION})
});
