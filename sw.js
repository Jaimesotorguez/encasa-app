'use strict';
// Guarda la app en el móvil para que abra sin conexión. Los datos nunca pasan por aquí.
const V='encasa-555ac9c838',F=["./", "app.css", "arranque.js", "atk.woff2", "bri.woff2", "casa.js", "core.js", "cuentas.js", "data.js", "diario.js", "hoy.js", "ia.js", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest", "nube.js", "regla.js", "ui.js", "web.css", "web.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('encasa-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
