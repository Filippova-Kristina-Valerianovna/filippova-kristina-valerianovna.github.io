const root=self.registration.scope, prefix='pix-practice-', name=prefix+'b6bcac74ab7d68';
const resources=['./','index.html','app.js','style.css','unlock.js','icon.svg','icon180.png','icon192.png','icon512.png','manifest.webmanifest','../assets/Inter_400Regular.woff','../assets/Inter_700Bold.woff'].map(s=>new URL(s,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name);
 await cache.addAll(resources.map(u=>new Request(u,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith(prefix)&&old!==name)await caches.delete(old);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);u.hash='';
 if(e.request.method!=='GET'||!resources.includes(u.href))return;
 e.respondWith((async()=>{
  const cache=await caches.open(name);
  return (await cache.match(u.href))||fetch(e.request)
 })())
});
