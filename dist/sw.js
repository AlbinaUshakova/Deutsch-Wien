const CACHE="deutsch-wien-shell-v28";
const ASSETS=["./","./index.html","./style.css?v=28","./app.js?v=28","./listvin.js?v=28","./topics.js","./vocabulary.js?v=28","./translations.js?v=28","./genders.js?v=28","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("deutsch-wien-shell-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{const req=event.request;if(req.method!=="GET"||new URL(req.url).origin!==self.location.origin)return;if(req.mode==="navigate"){event.respondWith(fetch(req).catch(()=>caches.match("./index.html")));return;}event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));});
