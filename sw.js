const CACHE='jarvis-v4-20261221-41';
const FILES=['./','./index.html','./style-v4.css?v=4.1','./assistant-v41.js?v=4.1','./app-v4.js?v=4.1','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^jarvis-v[234]-/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url),scope=new URL(self.registration.scope);if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).then(r=>r.ok?r:Promise.reject()).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return;}
event.respondWith(caches.open(CACHE).then(c=>c.match(event.request).then(r=>r||fetch(event.request))));});

self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{const client=clients.find(c=>c.url.startsWith(self.registration.scope));return client?client.focus():self.clients.openWindow('./')}))});
