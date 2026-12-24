// DJ Clemente: guarda la app y la música para que funcione sin internet.
const CACHE = 'djclemente-202612240451';
const SHELL = ["./","./index.html","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png"];
const AUDIO = ["./audio/cumbia.m4a","./audio/disco.m4a","./audio/dnb.m4a","./audio/dubstep.m4a","./audio/edm.m4a","./audio/funk.m4a","./audio/hiphop.m4a","./audio/house.m4a","./audio/house2.m4a","./audio/lofi.m4a","./audio/reggaeton.m4a","./audio/scratch.m4a","./audio/sfx_bocina.m4a","./audio/sfx_boom.m4a","./audio/sfx_laser.m4a","./audio/sfx_palmas.m4a","./audio/sfx_rebobinar.m4a","./audio/sfx_sirena.m4a","./audio/sfx_subida.m4a","./audio/techno.m4a","./audio/trance.m4a","./audio/trap.m4a","./audio/ui_estrella.m4a","./audio/ui_mal.m4a","./audio/ui_nivel.m4a","./audio/ui_ok.m4a","./audio/ui_tap.m4a"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    const c = await caches.open(CACHE);
    // reutiliza la música ya bajada en versiones anteriores
    for (const k of ks) if (k !== CACHE && k.startsWith('djclemente-')) {
      const old = await caches.open(k);
      for (const a of AUDIO) { const r = await old.match(a); if (r) await c.put(a, r); }
      await caches.delete(k);
    }
    await self.clients.claim();
    // baja el resto de la música en segundo plano
    for (const a of AUDIO) { if (!(await c.match(a))) { try { const r = await fetch(a); if (r.ok) await c.put(a, r); } catch (_) {} } }
  })());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const isAudio = url.pathname.includes('/audio/');
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit && isAudio) return hit;
    const net = fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
