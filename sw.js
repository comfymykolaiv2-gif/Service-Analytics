// «Мої показники сервісів»: робота без мережі для самої сторінки.
// Файли даних (data/) не кешуються тут: застосунок сам зберігає останні дані в телефоні.
const CACHE='mp-shell-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/data/'))return;
  // Спершу мережа, щоб нова версія сторінки з’являлася одразу; без мережі віддаємо збережену.
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r.mode==='navigate'?'./index.html':r,cp))}return res})
    .catch(()=>caches.match(r.mode==='navigate'?'./index.html':r).then(m=>m||caches.match('./'))));
});
