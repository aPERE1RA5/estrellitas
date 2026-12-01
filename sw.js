// Service worker: guarda la app en la tablet para que funcione sin conexión.
//
// Al publicar, tools/preparar-publicacion.mjs rellena VERSION y ARCHIVOS
// (todos los archivos de la app). Cada publicación crea una caché nueva
// y borra la anterior. En local (sin publicar) solo hay caché "sobre la marcha".

const VERSION = 'dev';
const ARCHIVOS = []; // se rellena al publicar
const CACHE = `estrellitas-${VERSION}`;

self.addEventListener('install', (evento) => {
  evento.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(['./', ...ARCHIVOS]);
    // Grabaciones de voz (lista generada al publicar).
    try {
      const r = await fetch('audio/indice.json', { cache: 'no-store' });
      if (r.ok) {
        await cache.put('audio/indice.json', r.clone());
        const { archivos } = await r.json();
        await cache.addAll(archivos.map((id) => `audio/${id}.mp3`));
      }
    } catch {
      /* sin grabaciones: se usará la voz del navegador */
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    for (const nombre of await caches.keys()) {
      if (nombre.startsWith('estrellitas-') && nombre !== CACHE) await caches.delete(nombre);
    }
    await self.clients.claim();
  })());
});

// Primero la caché (rápido y sin conexión); si no está, red y se guarda.
self.addEventListener('fetch', (evento) => {
  const peticion = evento.request;
  if (peticion.method !== 'GET' || new URL(peticion.url).origin !== self.location.origin) return;

  evento.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const esNavegacion = peticion.mode === 'navigate';
    const enCache = await cache.match(esNavegacion ? './' : peticion, { ignoreSearch: true });
    if (enCache) return enCache;
    try {
      const respuesta = await fetch(peticion);
      if (respuesta.ok && respuesta.status === 200) cache.put(peticion, respuesta.clone());
      return respuesta;
    } catch {
      return new Response('', { status: 504, statusText: 'Sin conexión' });
    }
  })());
});
