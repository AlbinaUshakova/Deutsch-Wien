const CACHE="deutsch-wien-shell-v29";
const ASSETS=["./","./index.html","./style.css?v=29","./app.js?v=29","./study-references.js?v=29","./listvin.js?v=29","./topics.js","./vocabulary.js?v=29","./translations.js?v=29","./genders.js?v=29","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("deutsch-wien-shell-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{const req=event.request;if(req.method!=="GET"||new URL(req.url).origin!==self.location.origin)return;if(req.mode==="navigate"){event.respondWith(fetch(req).catch(()=>caches.match("./index.html")));return;}event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));});
