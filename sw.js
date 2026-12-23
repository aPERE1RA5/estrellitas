// Service worker: guarda la app en la tablet para que funcione sin conexión.
//
// Al publicar, tools/preparar-publicacion.mjs rellena VERSION y ARCHIVOS
// (todos los archivos de la app). Cada publicación crea una caché nueva
// y borra la anterior. En local (sin publicar) solo hay caché "sobre la marcha".

const VERSION = 'dev';
const ARCHIVOS = []; // se rellena al publicar: lo imprescindible, se guarda al instalar
const DIFERIDOS = []; // se rellena al publicar: ilustraciones, se guardan en segundo plano (mensaje «precalentar»)
const CACHE = `estrellitas-${VERSION}`;
// Las grabaciones de voz van en una caché propia que NO se borra al publicar otra versión (son 25 MB: la tablet
// no tiene que volver a bajarlas cada vez). Si se regeneran con otra voz, sube el número para descartar las viejas.
const VOZ = 'estrellitas-voz-1';
// Los cuentos (láminas y voces) también van aparte y sobreviven a las versiones: se guardan al abrirlos. Si cambian los de uno ya publicado, sube el número.
const CUENTOS = 'estrellitas-cuentos-1';
const esCuento = (url) => /\/cuentos\/[^/]+\/(voz\/)?[^/]+\.(webp|mp3|json)$/.test(new URL(url).pathname);
const esGrabacion = (url) => /\/audio\/[^/]+\.mp3$/.test(new URL(url).pathname);

self.addEventListener('install', (evento) => {
  evento.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Solo lo imprescindible: la app se instala enseguida. Las grabaciones llegan después, poco a poco («precalentar»).
    // `reload`: siempre del servidor, nunca de la caché del navegador (podría dar un archivo de la versión anterior).
    await cache.addAll(['./', ...ARCHIVOS].map((f) => new Request(f, { cache: 'reload' })));
    try {
      const r = await fetch('audio/lista.txt', { cache: 'no-store' });
      if (r.ok) await cache.put('audio/lista.txt', r);
    } catch {
      /* sin grabaciones: se usará la voz del navegador */
    }
    await self.skipWaiting();
    insistir();
  })());
});

// Si a la versión vieja le llega trabajo justo cuando esta va a entrar, Chrome se olvida de activarla: se queda esperando para siempre
// y la app, colgada al recargar. Volver a pedirlo lo desatasca (también con la app abierta en una versión antigua).
let activada = false;
function insistir(veces = 30) {
  if (activada || !veces) return;
  self.skipWaiting();
  setTimeout(() => insistir(veces - 1), 1000);
}

self.addEventListener('activate', (evento) => {
  activada = true;
  evento.waitUntil((async () => {
    const voz = await caches.open(VOZ);
    for (const nombre of await caches.keys()) {
      if (!nombre.startsWith('estrellitas-') || nombre === CACHE || nombre === VOZ || nombre === CUENTOS) continue;
      // Versiones antiguas guardaban las grabaciones en su caché: se pasan a la de voz antes de borrarla.
      if (!nombre.startsWith('estrellitas-voz-')) {
        const vieja = await caches.open(nombre);
        for (const peticion of await vieja.keys()) {
          if (esGrabacion(peticion.url) && !(await voz.match(peticion))) await voz.put(peticion, await vieja.match(peticion));
        }
      }
      await caches.delete(nombre);
    }
    await self.clients.claim();
  })());
});

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
// Lista compacta de grabaciones (copia de leerLista de core/frases.js: el service worker no es un módulo).
function leerLista(texto) {
  let anterior = '';
  return texto.split('\n').filter(Boolean).map((linea) => (anterior = anterior.slice(0, parseInt(linea[0], 36)) + linea.slice(1)));
}

// La app avisa cuando ya está cargada: entonces se guardan, poco a poco y sin frenar nada, las ilustraciones
// y las grabaciones de voz que aún no están (las que se usan antes ya se habrán guardado al pedirlas).
let precalentando = null;
self.addEventListener('message', (evento) => {
  if (evento.data !== 'precalentar') return;
  precalentando ||= precalentar().finally(() => { precalentando = null; });
  evento.waitUntil(precalentando);
});

async function precalentar() {
  const cache = await caches.open(CACHE);
  await guardarPocoAPoco(cache, DIFERIDOS, 12);
  const lista = await cache.match('audio/lista.txt');
  if (!lista) return;
  const ids = new Set(leerLista(await lista.text()));
  const voz = await caches.open(VOZ);
  // Fuera las grabaciones de frases que ya no existen.
  for (const peticion of await voz.keys()) {
    const id = new URL(peticion.url).pathname.split('/').pop().replace(/\.mp3$/, '');
    if (!ids.has(id)) await voz.delete(peticion);
  }
  await guardarPocoAPoco(voz, [...ids].map((id) => `audio/${id}.mp3`), 6, 50);
}

/** Guarda en la caché los archivos que falten, de `tanda` en `tanda` (con un respiro entre tandas). */
async function guardarPocoAPoco(cache, archivos, tanda, respiro = 0) {
  // Lo que ya está se mira de una vez (antes era un `match` por archivo: 2.559 consultas en cada arranque, que frenaban
  // todo lo demás que pide la app al service worker justo cuando la niña empieza a tocar).
  const hay = new Set((await cache.keys()).map((q) => new URL(q.url).pathname));
  const base = new URL(self.registration.scope).pathname;
  const faltan = archivos.filter((f) => !hay.has(base + f));
  for (let i = 0; i < faltan.length; i += tanda) {
    await Promise.all(faltan.slice(i, i + tanda).map((f) => cache.add(f).catch(() => {})));
    if (respiro) await pausa(respiro);
  }
}

// Las cachés se abren una vez y se reutilizan (cada toque de la app pide archivos: módulos, dibujos, voz).
const abiertas = new Map();
const abrir = (nombre) => {
  if (!abiertas.has(nombre)) abiertas.set(nombre, caches.open(nombre));
  return abiertas.get(nombre);
};

// Primero la caché (rápido y sin conexión); si no está, red y se guarda.
self.addEventListener('fetch', (evento) => {
  const peticion = evento.request;
  if (peticion.method !== 'GET' || new URL(peticion.url).origin !== self.location.origin) return;
  if (new URL(peticion.url).searchParams.has('red')) return; // lo que hay publicado ahora mismo (core/version.js): directo a internet

  evento.respondWith((async () => {
    const url = new URL(peticion.url);
    const cache = await abrir(esGrabacion(peticion.url) ? VOZ : esCuento(peticion.url) ? CUENTOS : CACHE);
    const esNavegacion = peticion.mode === 'navigate';
    // ignoreSearch obliga a recorrer la caché: solo cuando la dirección lleva «?…».
    const enCache = await cache.match(esNavegacion ? './' : peticion, url.search ? { ignoreSearch: true } : undefined);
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
