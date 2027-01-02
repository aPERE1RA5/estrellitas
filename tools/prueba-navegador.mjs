// Prueba la app en un navegador de verdad (Chromium con Playwright), como la usaría una niña
// en una tablet y como la usaría un adulto en Familia. Se ejecuta antes de cada publicación:
// si algo se rompe, no se publica.
//
//   node tools/preparar-publicacion.mjs _site
//   node tools/prueba-navegador.mjs _site
//
// Necesita Playwright:  npm install --no-save playwright  y  npx playwright install chromium
import { PAGINA_CUENTOS } from '../core/cuentos.js';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { RAIZ } from './comun.mjs';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('✖ Falta Playwright. Instálalo con:  npm install --no-save playwright && npx playwright install chromium');
  process.exit(1);
}

const carpeta = path.resolve(process.argv[2] || '_site');
const BASE = '/estrellitas/'; // como en GitHub Pages
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json',
};

// Servidor estático mínimo
const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (!url.pathname.startsWith(BASE)) return res.writeHead(404).end();
  let ruta = decodeURIComponent(url.pathname.slice(BASE.length)) || 'index.html';
  if (ruta.endsWith('/')) ruta += 'index.html';
  const archivo = path.join(carpeta, ruta);
  if (!archivo.startsWith(carpeta)) return res.writeHead(403).end();
  try {
    const datos = await readFile(archivo);
    res.writeHead(200, { 'content-type': TIPOS[path.extname(archivo)] || 'application/octet-stream' }).end(datos);
  } catch {
    res.writeHead(404).end('no existe');
  }
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const URL_APP = `http://127.0.0.1:${servidor.address().port}${BASE}`;

const navegador = await chromium.launch();
const contexto = await navegador.newContext({
  viewport: process.env.VISTA ? { width: +process.env.VISTA.split('x')[0], height: +process.env.VISTA.split('x')[1] } : { width: 1180, height: 820 }, hasTouch: true, reducedMotion: 'reduce', acceptDownloads: true,
});
await contexto.addInitScript(() => { try { localStorage.setItem('estrellitas-rapido', '1'); } catch { /* sin almacenamiento */ } });
// Quién dio de baja cada imagen (`blob:`) y cuándo: si algo la pide después, el aviso de la consola por sí solo no dice de dónde sale.
await contexto.addInitScript(() => {
  const bajas = (window.__bajas = new Map());
  const baja = URL.revokeObjectURL.bind(URL);
  URL.revokeObjectURL = (u) => { bajas.set(u, { t: performance.now(), pila: new Error().stack.split('\n').slice(2, 6).map((l) => l.trim().replace(/https?:\/\/[^/]+/g, '')).join(' < ') }); baja(u); };
});
const p = await contexto.newPage();
const errores = [];
let pasoActual = '';
p.on('pageerror', (e) => errores.push(`Error en la página: ${e.message}`));
p.on('console', async (m) => {
  if (m.type() !== 'error') return;
  const url = m.location().url;
  const k = errores.push(`Consola: ${m.text()} (${url || 'sin dirección'}) en «${pasoActual}»`) - 1;
  if (!url?.startsWith('blob:')) return;
  const quien = await p.evaluate((u) => {
    const b = window.__bajas?.get(u);
    const donde = [...document.querySelectorAll('*')].filter((e) => e.src === u || e.getAttribute('href') === u || e.getAttribute('style')?.includes(u)).map((e) => e.outerHTML.slice(0, 160));
    return { baja: b ? `hace ${Math.round(performance.now() - b.t)} ms: ${b.pila}` : 'no en esta página', donde };
  }, url).catch(() => null);
  errores[k] += ` ${JSON.stringify(quien)}`;
});
p.on('dialog', (d) => d.accept());
// Lo último que ha pasado (páginas abiertas y avisos): sale con cada fallo, para entender los que solo ocurren a veces.
const rastro = [];
const anotarRastro = (texto) => { rastro.push(`${new Date().toISOString().slice(17, 23)} ${texto}`); if (rastro.length > 8) rastro.shift(); };
p.on('framenavigated', (f) => anotarRastro(`abre ${f.url().slice(-20)}`));
p.on('console', (m) => ['warning', 'error'].includes(m.type()) && anotarRastro(`${m.type()}: ${m.text().slice(0, 140)}`));
p.on('requestfailed', (q) => anotarRastro(`petición fallida: ${q.url().slice(-50)} ${q.failure()?.errorText}`));

p.setDefaultTimeout(10000);
let fallos = 0;
const tiempos = [];
let pasos = 0;
async function paso(nombre, fn) {
  // SOLO=<texto>: para desarrollar, ejecuta solo los pasos que lo contienen (más los 3 primeros, que dejan la app lista).
  if (process.env.SOLO && ++pasos > 3 && !new RegExp(process.env.SOLO, 'i').test(nombre)) return;
  const inicio = Date.now();
  pasoActual = nombre;
  try {
    await fn();
    tiempos.push([Date.now() - inicio, nombre]);
    console.log('✔', nombre);
  } catch (e) {
    fallos++;
    const esperando = e.message.split('\n').find((l) => l.includes('waiting for'));
    console.log('✖', nombre, '\n   ', e.message.split('\n')[0], esperando ? `\n    ${esperando.trim()}` : '');
    await p.screenshot({ path: path.join(RAIZ, `fallo-${fallos}.png`) }).catch(() => {});
    // Con un tope: si la app está colgada, esto no debe colgar también la prueba.
    const seVe = await Promise.race([new Promise((ok) => setTimeout(() => ok('la página no responde'), 5000)), p.evaluate(async () => ({
      pantalla: [...document.querySelectorAll('.pantalla')].map((x) => x.className).join(' | ') || document.body.innerText.slice(0, 80),
      visible: document.visibilityState, versionNueva: document.documentElement.dataset.versionNueva || 'no',
      tiempo: await (await import('./core/db.js')).leer('estado', 'tiempo'), limite: (await import('./core/ajustes.js')).ajustes().minutosDiarios,
    })).catch((x) => x.message.split('\n')[0])]);
    console.log('    se veía:', JSON.stringify(seVe), '\n    antes:', rastro.join('\n           '));
    // Volver al inicio para que el siguiente paso empiece limpio.
    await p.goto(`${URL_APP}?sw`).catch(() => {});
    await p.click('.empezar').catch(() => {});
  }
}
const comprobar = (cond, mensaje) => { if (!cond) throw new Error(mensaje); };

async function responderPregunta() {
  // Responde bien a la primera (la respuesta lleva un atributo invisible solo para esta prueba).
  await p.waitForSelector('.opcion:not(.descartada)', { timeout: 20000 });
  await p.tap('.opcion[data-respuesta]');
  await p.waitForFunction(() => !document.querySelector('.opcion.bien') || document.querySelector('.fin'), null, { timeout: 30000 });
}

/** Guarda en la base de datos de la tablet un valor de "estado" (para preparar situaciones). */
const escribirEstado = (clave, valor) => p.evaluate(([k, v]) => new Promise((r) => {
  const q = indexedDB.open('estrellitas');
  q.onsuccess = () => { const t = q.result.transaction('estado', 'readwrite'); t.objectStore('estado').put(v, k); t.oncomplete = r; };
}), [clave, valor]);

/** Toca la estrella de inicio; si es la primera vez, pasa también por el saludo y la explicación de la tienda. */
async function empezar() {
  await p.click('.empezar');
  await p.waitForSelector('.saludo, .baldosa, .dormir');
  if (await p.$('.saludo')) await pasarSaludo();
}
/** La visita guiada de la primera vez: pasa todos los pasos (hola, mapa, juegos, niveles, premios, tienda, ¡vamos!). */
async function pasarSaludo() {
  for (let k = 0; k < 12 && (await p.$('.saludo')); k++) {
    await p.click('.saludo-seguir:not(.oculto)', { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(150);
  }
  await p.waitForSelector('.saludo', { state: 'detached' });
}

/** Enciende o apaga la voz desde Familia (apagada, las pruebas de juegos van mucho más rápido). */
async function conVoz(activa) {
  await entrarFamilia('sonido');
  await p.getByLabel('Voz', { exact: true }).setChecked(activa);
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
}

/** Arrastra objetos de la mesa a la cesta hasta que haya n (con el ratón: genera pointer events). */
async function llenarCesta(n) {
  const cesta = await p.locator('.cesta').boundingBox();
  while ((await p.locator('.cesta-contenido .objeto').count()) < n) {
    const o = await p.locator('.mesa .objeto:not(.en-cesta)').first().boundingBox();
    await p.mouse.move(o.x + o.width / 2, o.y + o.height / 2);
    await p.mouse.down();
    await p.mouse.move(cesta.x + cesta.width / 2, cesta.y + cesta.height / 2, { steps: 5 });
    await p.mouse.up();
  }
}

/** Entra en Familia (resolviendo el reto) y, si se pide, abre una de sus pestañas. */
async function entrarFamilia(id) {
  await p.click('[aria-label="Familia (adultos)"]');
  const [a, b] = (await p.textContent('.reto-pregunta')).match(/\d+/g).map(Number);
  for (const d of String(a * b)) await p.click(`.tecla:text-is("${d}")`);
  await p.click('.tecla:text-is("✓")');
  await p.waitForSelector('.pantalla.familia');
  if (id) await pestana(id);
}

/** Abre una pestaña de Familia: progreso, tiempo, sonido, imagenes, copias o ajustes. */
/** La tienda se abre desde su cuarto (el botón de su cara en el mapa). */
async function abrirTienda() {
  await p.click('.avatar-boton');
  await p.waitForSelector('.pantalla.cuarto .cuarto-escena');
  await p.click('.pantalla.cuarto [aria-label="Mi avatar"]');
  await p.waitForSelector('.rejilla-tienda');
}

async function pestana(id) {
  await p.click(`[data-pestana="${id}"]`);
  await p.waitForSelector(`[data-panel="${id}"]:not([hidden])`);
}

const leerBD = (almacen) => p.evaluate((a) => new Promise((r) => {
  const q = indexedDB.open('estrellitas');
  q.onsuccess = () => { const t = q.result.transaction(a); const g = t.objectStore(a).getAll(); t.oncomplete = () => r(g.result); };
}), almacen);

await paso('primera vez: ella saluda, explica la tienda y entra; la segunda vez ya no', async () => {
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.saludo');
  comprobar(!!(await p.$('.saludo .avatar-grande svg')), 'el saludo debe mostrarla (su ilustración o el dibujo de reserva)');
  comprobar(!(await p.$('.saludo input, .saludo .pestana')), 'el saludo no es una pantalla de elegir');
  // La visita guiada enseña, paso a paso, el mapa, los juegos, los niveles, los premios y la tienda.
  const vistos = new Set();
  for (let k = 0; k < 12 && (await p.$('.saludo')); k++) {
    for (const c of ['.tour-mapa', '.tour-juegos', '.tour-niveles', '.tour-premios', '.saludo-tienda']) if (await p.$(`.saludo ${c}`)) vistos.add(c);
    if (process.env.CAPTURAS) { await p.waitForTimeout(3200); await p.screenshot({ path: path.join(process.env.CAPTURAS, `saludo-${k}.png`) }); }
    await p.click('.saludo-seguir:not(.oculto)', { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(700);
  }
  comprobar(vistos.size === 5, `la visita guiada debe enseñar mapa, juegos, niveles, premios y tienda (vio ${[...vistos]})`);
  await p.waitForSelector('.baldosa');
  const hecho = await p.evaluate(() => new Promise((r) => {
    const q = indexedDB.open('estrellitas');
    q.onsuccess = () => {
      const g = q.result.transaction('estado').objectStore('estado').get('saludoHecho');
      g.onsuccess = () => r(g.result);
    };
  }));
  comprobar(hecho === true, 'no se ha guardado que ya saludó');
  await p.reload();
  await p.click('.empezar');
  await p.waitForSelector('.baldosa');
});

// Las asignaturas cerradas (🔒) se prueban en su propio paso: para recorrerlas todas, se apaga el bloqueo.
await paso('bloqueos apagados para recorrer todas las asignaturas', async () => {
  await p.evaluate(async () => { await (await import('./core/ajustes.js')).guardarAjustes({ bloqueos: false }); });
  await p.reload();
  await p.click('.empezar');
  await p.waitForSelector('.baldosa');
  comprobar(!(await p.$('.baldosa.bloqueado')), 'con los bloqueos apagados no debería haber nada cerrado');
});

const asignaturas = await p.$$eval('.baldosa:not(.repaso)', (bs) => bs.map((b) => b.getAttribute('aria-label')));
await paso(`hay asignaturas en el inicio (${asignaturas.join(', ')})`, async () => comprobar(asignaturas.length > 0, 'ninguna'));

await paso('música de ambiente: mapa según la temporada, taller y familia, nunca al aprender, descansa sola y se elige en Familia', async () => {
  const suena = (id) => p.waitForFunction((x) => (document.documentElement.dataset.musica || '') === x, id, { timeout: 8000 })
    .catch(async () => { throw new Error(`debería sonar «${id || 'nada'}» y suena «${await p.evaluate(() => document.documentElement.dataset.musica || 'nada')}»`); });
  const conTema = (t) => p.evaluate(async (x) => (await import('./core/temporadas.js')).fijarTema(x), t);
  const temaAntes = await p.evaluate(async () => (await import('./core/temporadas.js')).temaActual());
  // El mapa sigue al tema de temporada (por defecto).
  await suena(await p.evaluate(async () => (await import('./core/musica.js')).melodiaDeZona('mapa')));
  await conTema('halloween');
  await p.click('[aria-label="Taller de pintar y construir"]');
  await suena('acuarela');
  await p.click('[aria-label="Inicio"]');
  await suena('calabazas');
  await conTema(null);
  await p.click('[aria-label="Jugamos en familia"]');
  await suena('fiesta');
  await p.click('[aria-label="Inicio"]');
  await suena('paseo'); // sin tema
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  await p.waitForSelector('.elegir-juego');
  await suena(''); // mientras aprende, sin música
  await p.click('[aria-label="Inicio"]');
  await suena('paseo');
  // Descanso: tras sonar un rato seguido se calla, también al cambiar de pantalla dentro del taller, y vuelve al salir.
  await p.evaluate(async () => (await import('./core/ajustes.js')).guardarAjustes({ minutosMusica: 0.04 }));
  await p.click('[aria-label="Taller de pintar y construir"]');
  await suena('acuarela');
  await suena('');
  await p.click('[aria-label="Pintar"]');
  await p.waitForSelector('.lienzo-pintar');
  await p.waitForTimeout(300);
  comprobar(!(await p.evaluate(() => document.documentElement.dataset.musica)), 'tras descansar no debe volver dentro del mismo sitio');
  await p.evaluate(async () => (await import('./core/ajustes.js')).guardarAjustes({ minutosMusica: 5 }));
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await suena('paseo');
  await entrarFamilia('sonido');
  await suena('');
  comprobar((await p.$$('.zona-musica select')).length === 4, 'faltan las 4 zonas en Familia');
  comprobar(await p.$('[data-zona="mapa"] option[value="temporada"]'), 'falta «según el tema de temporada»');
  await p.evaluate(async () => { const c = (await import('./core/sonidos.js')).contexto(), crear = c.createBufferSource.bind(c); self.notasMusica = 0; c.createBufferSource = () => { self.notasMusica++; return crear(); }; });
  await p.click('[data-melodia="copos"]');
  await suena('copos');
  await p.waitForFunction(() => self.notasMusica >= 4, null, { timeout: 15000 }); // los instrumentos grabados llegan y se tocan
  await p.click('[data-melodia="copos"]'); // otra vez: para
  await suena('');
  // Nota del modo prueba: cada efecto se puede oír uno a uno (aunque los efectos estén apagados).
  const efectos = await p.$$('[aria-label^="Escuchar el efecto"]');
  const cuantosEfectos = await p.evaluate(async () => Object.keys((await import('./core/sonidos.js')).NOMBRES_EFECTOS).length);
  comprobar(efectos.length === cuantosEfectos && cuantosEfectos >= 11, `faltan botones de efectos: ${efectos.length} de ${cuantosEfectos}`);
  const sonaron = await p.evaluate(async () => {
    const { contexto, prepararSonidos } = await import('./core/sonidos.js');
    const c = contexto();
    await prepararSonidos();
    let grabaciones = 0;
    const crear = c.createBufferSource.bind(c);
    c.createBufferSource = () => { grabaciones++; return crear(); };
    const botones = document.querySelectorAll('[aria-label^="Escuchar el efecto"]');
    for (const b of botones) b.click();
    c.createBufferSource = crear;
    return grabaciones / botones.length;
  });
  comprobar(sonaron === 1, `cada botón de efecto debe sonar: ${sonaron}`);
  // Una canción propia (un archivo de sonido corto hecho aquí): se guarda en la tablet y se elige para el taller.
  const muestras = 8000;
  const wav = Buffer.alloc(44 + muestras * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + muestras * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(muestras * 2, 40);
  for (let k = 0; k < muestras; k++) wav.writeInt16LE(Math.round(3000 * Math.sin(k / 4)), 44 + k * 2);
  const [selector] = await Promise.all([p.waitForEvent('filechooser'), p.click('text=Añadir canciones')]);
  await selector.setFiles({ name: 'nuestra_cancion.wav', mimeType: 'audio/wav', buffer: wav });
  await p.waitForSelector('.cancion');
  const clave = await p.getAttribute('.cancion', 'data-cancion');
  comprobar((await p.textContent('.cancion')).includes('nuestra cancion'), 'la canción no se llama como el archivo');
  comprobar(await p.$(`[data-zona="taller"] option[value="${clave}"]`), 'la canción no se puede elegir para un sitio');
  await p.selectOption('[data-zona="mapa"]', 'estrellas');
  await p.selectOption('[data-zona="taller"]', clave);
  await p.click('[aria-label="Inicio"]');
  await suena('estrellas');
  await p.click('[aria-label="Taller de pintar y construir"]');
  await suena(clave);
  await p.click('[aria-label="Inicio"]');
  await entrarFamilia('sonido');
  await p.click(`.cancion[data-cancion="${clave}"] [aria-label="Quitar la canción"]`); // (el diálogo se acepta solo)
  await p.waitForFunction(() => !document.querySelector('.cancion'));
  await p.selectOption('[data-zona="taller"]', 'ninguna');
  await p.click('[aria-label="Inicio"]');
  await p.click('[aria-label="Taller de pintar y construir"]');
  await suena('');
  await p.click('[aria-label="Inicio"]');
  await entrarFamilia('sonido');
  await p.selectOption('[data-zona="mapa"]', 'temporada');
  await p.selectOption('[data-zona="taller"]', 'acuarela');
  await p.getByLabel('Música de ambiente', { exact: true }).setChecked(false);
  await p.click('[aria-label="Inicio"]');
  await suena('');
  await conTema(temaAntes);
  // Se deja apagada para el resto de la prueba (y se comprueba que el ajuste se guarda).
  comprobar((await p.evaluate(async () => (await import('./core/ajustes.js')).ajustes().musica)) === false, 'no se guarda «sin música»');
});

// Lo que aparece al empezar cualquiera de los juegos (para comprobar que arrancan sin tener que jugarlos).
const RAIZ_JUEGO = '.opcion, .juego-contar, .tablero, .juego-trazar, .juego-laberinto, .juego-puntos, .juego-clasificar, .juego-palabras, .juego-fabrica, .juego-globos, .juego-colorear, .juego-construir, .juego-serie, .juego-sombras, .juego-ruta, .juego-calcular, .juego-silabas, .juego-lugar, .juego-escenas, .juego-ordenar, .juego-intruso, .menu-memoria, .juego-unir, .juego-busca, .juego-muneco, .juego-cara';

for (const nombre of asignaturas) {
  await paso(`«${nombre}» abre y arranca su primer juego`, async () => {
    await p.click(`[aria-label="${nombre}"]`);
    await p.waitForSelector('.elegir-juego');
  await p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0');
    await p.waitForSelector(RAIZ_JUEGO, { timeout: 20000 });
    await p.click('[aria-label="Inicio"]');
    await p.waitForSelector('.inicio');
  });
}

await paso('una sesión completa guarda el progreso y da estrellas', async () => {
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  await p.waitForSelector('.elegir-juego');
  await p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0');
  while (!(await p.$('.fin'))) await responderPregunta();
  const progreso = await leerBD('progreso');
  comprobar(progreso.length >= 3, `solo ${progreso.length} registros de progreso`);
  await p.waitForSelector('.estrella-fin'); // aparecen una a una (⭐, o 😊 si no ganó ninguna)
  const estrellas = await p.evaluate(() => new Promise((r) => {
    const q = indexedDB.open('estrellitas');
    q.onsuccess = () => {
      const g = q.result.transaction('estado').objectStore('estado').get('estrellas');
      g.onsuccess = () => r(g.result || 0);
    };
  }));
  comprobar(estrellas > 0, 'no se ha ganado ninguna estrella');
  await p.click('[aria-label="Inicio"]');
});

await paso('al terminar una sesión se ve el premio al que se acerca', async () => {
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  await p.waitForSelector('.elegir-juego');
  await p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0');
  while (!(await p.$('.fin'))) await responderPregunta();
  await p.waitForSelector('.premio .progreso-premio');
  await p.click('[aria-label="Inicio"]');
});

await paso('mapa y álbum: los adornos llegan tras los lugares, y en reposo quedan listos los estilos del álbum sin tocar los de la tienda', async () => {
  await p.waitForSelector('.inicio .lugar');
  await p.waitForSelector('.mapa .juguete', { state: 'attached' });
  const orden = await p.$eval('.mapa', (m) => [...m.children].map((n) => (n.matches('.lugar') ? 'L' : n.matches('.decorado, .bicho') ? 'd' : 'c')).join(''));
  comprobar(/^c[cd]*L+$/.test(orden), `los adornos van detrás de los lugares (${orden})`);
  await p.waitForSelector('link[data-estilos="album"]', { state: 'attached', timeout: 15000 });
  await abrirTienda();
  await p.waitForSelector('.pestanas .pestana.activa');
  const [ancho, fondo, primario] = await p.$eval('.pestanas .pestana.activa', (b) => {
    const m = document.body.appendChild(Object.assign(document.createElement('i'), { style: 'background: var(--primario)' }));
    const r = [b.offsetWidth, getComputedStyle(b).backgroundColor, getComputedStyle(m).backgroundColor];
    m.remove();
    return r;
  });
  comprobar(ancho === 80 && fondo === primario, `las pestañas de la tienda no deben tomar los estilos del álbum (${ancho} px, ${fondo})`);
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
});

await paso('trofeo: al ganar todos los niveles de una asignatura, celebración especial (una sola vez) y se guarda en el álbum', async () => {
  // La primera asignatura, con todos los niveles de su edad ganados salvo la última partida: la sesión siguiente da la 🏅.
  const id = await p.evaluate(async (titulo) => {
    const { cargarTodas } = await import('./core/contenido.js');
    const a = (await cargarTodas()).find((x) => x.titulo === titulo);
    const { VICTORIAS_PARA_SUBIR } = await import('./core/dificultad.js');
    const bd = await import('./core/db.js');
    const dif = (await bd.leer('estado', 'dificultad')) || {};
    dif[a.id] = { ...(dif[a.id] || {}), elegido: 1, desbloqueado: 3, ganadas: { 1: VICTORIAS_PARA_SUBIR, 2: VICTORIAS_PARA_SUBIR, 3: VICTORIAS_PARA_SUBIR } };
    await bd.escribir('estado', dif, 'dificultad');
    return a.id;
  }, asignaturas[0]);
  const jugarUna = async () => {
    await p.click(`[aria-label="${asignaturas[0]}"]`);
    await p.waitForSelector('.elegir-juego');
    await p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0');
    while (!(await p.$('.fin'))) await responderPregunta();
  };
  await jugarUna();
  await p.waitForSelector('.celebracion-trofeo [data-trofeo="medalla"]');
  const ok = await p.$eval('.celebracion-trofeo [aria-label="Seguir"]', (b) => b.getBoundingClientRect().height >= 64);
  comprobar(ok, 'el botón de seguir debe medir al menos 64 px');
  await p.click('.celebracion-trofeo [aria-label="Seguir"]');
  await p.waitForFunction(() => !document.querySelector('.celebracion-trofeo'));
  comprobar(await p.isVisible('.pantalla.fin'), 'tras el trofeo debe verse el final de siempre');
  await p.click('[aria-label="Inicio"]');
  // Otra sesión: ya no se repite la celebración.
  await jugarUna();
  await p.waitForTimeout(800);
  comprobar(!(await p.$('.celebracion-trofeo')), 'el trofeo solo se celebra una vez');
  await p.click('[aria-label="Inicio"]');
  // En el álbum, la página de trofeos con la medalla puesta y la copa por conseguir.
  await p.click('[aria-label="Mi álbum"]');
  await p.click('[data-pagina="trofeos"]');
  await p.waitForSelector(`[data-trofeo="${id}/medalla"]`);
  comprobar(await p.$(`.balda-trofeo[data-asignatura="${id}"] .trofeo-balda.vacia`), 'la copa que falta debe verse en silueta');
  await p.click('[aria-label="Inicio"]');
  // Familia → Progreso: con la medalla ya ganada solo falta la copa; en otra asignatura se dice qué juegos faltan.
  await entrarFamilia('progreso');
  comprobar(!(await p.$(`[data-falta="${id}/medalla"]`)), 'la medalla ya ganada no debe salir como pendiente');
  comprobar(/faltan? \d+ temas?/.test(await p.textContent(`[data-falta="${id}/copa"]`)), 'debe decir cuántos temas faltan para la copa');
  const otra = await p.textContent('[data-falta="letras/medalla"]');
  comprobar(/Nivel 3 ganado en 0 de \d+ juegos/.test(otra) && /Memoria \(va por el \d\)|Todos van por el nivel \d/.test(otra), `debe decir qué juegos faltan para la medalla (${otra})`);
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
  // El resto de pasos no debe toparse con celebraciones: todos los trofeos, ya ganados.
  await p.evaluate(async (ids) => {
    const bd = await import('./core/db.js');
    await bd.escribir('estado', Object.fromEntries(ids.flatMap((x) => [[`${x}/medalla`, 'prueba'], [`${x}/copa`, 'prueba']])), 'trofeos');
  }, await p.evaluate(async () => (await (await import('./core/contenido.js')).cargarTodas()).map((x) => x.id)));
});

await paso('ayudas: tras fallar, la respuesta brilla y nunca se marca nada en rojo', async () => {
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  await p.waitForSelector('.elegir-juego');
  await p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0');
  await p.waitForSelector('.opcion:not(.descartada)');
  for (let i = 0; i < 2 && !(await p.$('.opcion.pista')); i++) {
    await p.tap('.opcion:not([data-respuesta]):not(.descartada)');
    await p.waitForTimeout(300);
  }
  await p.waitForSelector('.opcion.pista[data-respuesta]', { timeout: 20000 });
  const rojo = await p.$$eval('.opcion', (bs) => bs.some((b) => /rgb\(2[0-5]\d, [0-9]{1,2}, [0-9]{1,2}\)/.test(getComputedStyle(b).backgroundColor)));
  comprobar(!rojo, 'alguna opción se ha puesto roja');
  await p.click('[aria-label="Inicio"]');
});

await paso('voz apagada para acelerar las pruebas de los juegos', () => conVoz(false));

await paso('mapa vivo: farolillos de progreso, decorados que hacen una gracia y lugares que siguen abriéndose', async () => {
  await p.waitForSelector('.mapa');
  const lugares = await p.$$('.lugar.baldosa:not(.repaso)');
  comprobar((await p.$$('.lugar.baldosa:not(.repaso) .farolillos .farol')).length === lugares.length * 5, 'cada lugar debería tener 5 farolillos');
  comprobar(!(await p.$('.estrellas-lugar')), 'las estrellitas de abajo se sustituyen por farolillos');
  const deco = await p.$('.mapa .decorado');
  if (deco) {
    await deco.dispatchEvent('pointerdown');
    comprobar(await deco.evaluate((d) => [...d.classList].some((c) => c.startsWith('gracia-'))), 'tocar un decorado debería hacer una gracia');
    comprobar(!(await p.$('.elegir-juego')), 'tocar un decorado no abre nada');
  }
  // Rendimiento en la tablet: una animación que no acaba NUNCA va dentro de un dibujo SVG (lo repinta entero en cada fotograma:
  // con la mascota así, el mapa quieto ocupaba el 89 % del procesador de la tablet y todo tardaba en responder).
  const dentroDeSvg = await p.evaluate(() => document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().iterations === Infinity && a.effect.target?.closest?.('svg') && a.effect.target.tagName.toLowerCase() !== 'svg')
    .map((a) => `${a.animationName} en ${a.effect.target.getAttribute('class') || a.effect.target.tagName}`));
  comprobar(dentroDeSvg.length === 0, `el mapa no debería tener animaciones infinitas dentro de un SVG (${dentroDeSvg.join(', ')})`);
  // Aviso discreto de copia de seguridad en el botón de Familia (hay progreso y nunca se ha exportado una copia).
  comprobar(await p.$('[aria-label="Familia (adultos)"] .punto-aviso'), 'el botón de Familia debería avisar cuando falta una copia');
  comprobar((await p.$$('.lugar .juguete')).length >= 3, 'los lugares más usados deberían tener su objeto con personalidad');
  comprobar(await p.$eval('.lugar .juguete', (j) => getComputedStyle(j).pointerEvents) === 'none', 'el juguete no debe quitar toques al lugar');
  // En vertical, el nombre de cada lugar va al lado de la isla (no debajo, donde lo tapaba el siguiente).
  await p.setViewportSize({ width: 820, height: 1180 });
  await p.waitForSelector('.mapa.vertical .lugar.lado-izq .rotulo-lugar');
  await p.setViewportSize({ width: 1180, height: 820 });
  await p.waitForSelector('.mapa:not(.vertical)');
});

await paso('mapa: sílabas, palabras y sumas están cerradas (🔒) hasta ganar todos los niveles de vocales, letras y números', async () => {
  const recargar = async () => { await p.reload(); await p.click('.empezar'); await p.waitForSelector('.baldosa'); };
  await p.evaluate(async () => { await (await import('./core/ajustes.js')).guardarAjustes({ bloqueos: true }); });
  await recargar();
  for (const n of ['Sílabas', 'Primeras palabras', 'Sumas y restas']) {
    comprobar(!!(await p.$(`.baldosa.bloqueado[aria-label="${n}"] .candado`)), `«${n}» debería estar cerrada con su candado`);
  }
  await p.click('.baldosa.bloqueado[aria-label="Sílabas"]');
  await p.waitForTimeout(700);
  comprobar(!(await p.$('.elegir-juego')) && !!(await p.$('.mapa')), 'una asignatura cerrada no debería abrirse');
  // Ganados los niveles de los números, se abren las sumas; las sílabas siguen cerradas hasta ganar también vocales y letras.
  const guardar = (ids) => p.evaluate(async (ids2) => {
    const bd = await import('./core/db.js');
    const antes = (await bd.leer('estado', 'dificultad')) || {};
    for (const id of ids2) antes[id] = { elegido: 3, desbloqueado: 4, ganadas: { 1: 2, 2: 2, 3: 2 } };
    await bd.escribir('estado', antes, 'dificultad');
  }, ids);
  // La familia puede abrir a mano una sola asignatura cerrada (Familia → Ajustes).
  await p.evaluate(async () => { await (await import('./core/ajustes.js')).guardarAjustes({ abiertas: ['calculo'] }); });
  await recargar();
  comprobar(!(await p.$('.baldosa.bloqueado[aria-label="Sumas y restas"]')), 'abrir ya «Sumas y restas» desde Familia debería abrirla');
  comprobar(!!(await p.$('.baldosa.bloqueado[aria-label="Sílabas"]')), 'abrir una no abre las demás');
  await p.evaluate(async () => { await (await import('./core/ajustes.js')).guardarAjustes({ abiertas: [] }); });
  await guardar(['numeros']);
  await recargar();
  comprobar(!(await p.$('.baldosa.bloqueado[aria-label="Sumas y restas"]')), 'las sumas deberían abrirse al ganar los números');
  comprobar(!!(await p.$('.baldosa.bloqueado[aria-label="Sílabas"]')), 'las sílabas siguen cerradas sin vocales y letras');
  await guardar(['vocales', 'letras']);
  await recargar();
  comprobar(!(await p.$('.baldosa.bloqueado')), 'con todo ganado no debería quedar nada cerrado');
});

// ------------------------------------------------------------------ Jugamos en familia (juegos de mesa)
/** En el menú de «Jugamos en familia»: abre la pestaña de ese juego y lo toca. */
async function tocarJuegoMesa(juego) {
  await p.click(`.grupo-mesa[data-juegos~="${juego}"]`);
  await p.click(`[data-juego-mesa="${juego}"]`);
}
/** Deja elegidos los jugadores (y el nivel de la tablet) para el siguiente juego de mesa, y lo abre desde el mapa. */
async function abrirMesa(juego, jugadores, { nivel = 'facil', opciones = {}, antes } = {}) {
  await p.evaluate(async ([j, n, o, id]) => {
    const bd = await import('./core/db.js');
    await bd.escribir('estado', { jugadores: j, nivel: n, opciones: { [id]: o } }, 'mesa');
  }, [jugadores, nivel, opciones, juego]);
  if (!(await p.$('.mesa-menu'))) {
    if (!(await p.$('.mapa'))) await p.click('[aria-label="Inicio"]').catch(() => {});
    await p.click('[aria-label="Jugamos en familia"]');
  }
  await tocarJuegoMesa(juego);
  await p.waitForSelector('.mesa-elegir');
  comprobar((await p.$$('.jugador-tarjeta')).length === jugadores.length, `${juego}: no salen los ${jugadores.length} jugadores elegidos`);
  if (antes) await antes();
  await p.click('.empezar-mesa');
  await p.waitForSelector('.mesa-juego');
}
const YO = { ficha: 'avatar', maquina: false };
const TABLET = { ficha: 'robot', maquina: true };
const PERSONA = { ficha: 'unicornio', maquina: false };
/** Toca hasta que el juego acepte el toque (solo los acepta cuando es el turno de una persona). */
async function tocarHasta(selector, hecho, intentos = 40) {
  for (let k = 0; k < intentos; k++) {
    await p.click(selector, { force: true }).catch(() => {});
    if (await hecho()) return;
    await p.waitForTimeout(250);
  }
  throw new Error(`no se pudo tocar ${selector}`);
}
async function volverAlMenuMesa() {
  if (await p.$('.mesa-fin')) await p.click('[aria-label="Otros juegos"]');
  else {
    await p.click('[aria-label="Volver"]');
    await p.click('[aria-label="Volver"]');
  }
  await p.waitForSelector('.mesa-menu');
}

await paso('jugamos en familia: lugar en el mapa, 15 juegos, elegir jugadores (persona o tablet) y fichas', async () => {
  await p.click('[aria-label="Jugamos en familia"]');
  await p.waitForSelector('.mesa-menu');
  // Los 15 juegos, el Reino y el cuento, en 5 grupos: todos caben sin desplazar, en horizontal y en vertical.
  const tamano = p.viewportSize();
  for (const [width, height] of [[1333, 776], [820, 1180], [1024, 640], [640, 1024]]) {
    await p.setViewportSize({ width, height });
    const vistos = [];
    for (const g of await p.$$eval('.grupo-mesa', (l) => l.map((b) => b.getAttribute('aria-label')))) {
      await p.click(`.grupo-mesa[aria-label="${g}"]`);
      vistos.push(...await p.$$eval('.mesa-menu .baldosa', (l) => l.map((b) => b.dataset.juegoMesa)));
      const mide = () => p.$$eval('.mesa-menu button', (l) => l.filter((b) => { const r = b.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || Math.min(r.width, r.height) < 64; }).length);
      let fuera = await mide();
      for (let k = 0; fuera && k < 15; k++) { await p.waitForTimeout(200); fuera = await mide(); } // recién cambiado el tamaño, la página aún se está recolocando
      comprobar(!fuera, `${g}: ${fuera} botones no caben a ${width}×${height}`);
      if (process.env.CAPTURAS) { await p.waitForTimeout(600); await p.screenshot({ path: path.join(process.env.CAPTURAS, `mesa-menu-${vistos.length}-${width}.png`) }); }
    }
    comprobar(new Set(vistos).size === 17 && vistos.includes('reino') && vistos.includes('cuentos'), `deberían salir 15 juegos, el Reino y los cuentos: ${vistos}`);
  }
  await p.setViewportSize(tamano);
  await abrirMesa('tres', [YO, PERSONA]);
  await p.click('[aria-label="Volver"]');
  await p.waitForSelector('.mesa-elegir');
  // Cambiar la ficha del segundo jugador (se intercambian si ya la tiene otro) y que juegue la tablet.
  await p.click('.jugador-tarjeta[data-jugador="1"] .ficha-grande');
  await p.click('.ficha-opcion[data-ficha="gato"]');
  await p.click('.jugador-tarjeta[data-jugador="1"] .quien-juega');
  await p.waitForSelector('.jugador-tarjeta[data-jugador="1"] .quien-juega.maquina');
  comprobar(!!(await p.$('.opcion-mesa[data-nivel="lista"]')), 'con la tablet jugando, se elige su nivel');
  await p.click('.opcion-mesa[data-nivel="lista"]');
  await p.click('.empezar-mesa');
  await p.waitForSelector('.tablero-tres');
  const guardado = await p.evaluate(async () => (await import('./core/db.js')).leer('estado', 'mesa'));
  comprobar(guardado.jugadores[1].ficha === 'gato' && guardado.jugadores[1].maquina && guardado.nivel === 'lista', `se recuerda la elección: ${JSON.stringify(guardado)}`);
  // Partida contra la tablet lista: se juega hasta el final (gane quien gane, o empate).
  while (!(await p.$('.mesa-fin'))) {
    const libre = await p.$('.esperando .casilla-tres:not(.ocupada)');
    if (libre) await libre.click().catch(() => {});
    await p.waitForTimeout(300);
  }
  comprobar((await p.$$('.podio-jugador')).length === 2, 'en el final salen los dos jugadores');
  await p.click('[aria-label="Otra partida"]');
  await p.waitForSelector('.tablero-tres');
  await volverAlMenuMesa();
});

await paso('jugamos en familia: ▶️ se ve sin desplazar en los 15 juegos (1333×776 y 1024×640) y las reglas están plegadas', async () => {
  const antes = p.viewportSize();
  await p.evaluate(async () => (await import('./core/db.js')).escribir('estado', { jugadores: [], nivel: 'facil', opciones: {} }, 'mesa'));
  if (!(await p.$('.mesa-menu'))) await p.click('[aria-label="Jugamos en familia"]');
  await p.waitForSelector('.mesa-menu');
  const ids = await p.$$eval('.grupo-mesa', (l) => l.flatMap((b) => b.dataset.juegos.split(' ')).filter((id) => !['reino', 'cuentos'].includes(id))); // el Reino tiene su propia pantalla
  comprobar(ids.length === 15, `juegos con jugadores: ${ids}`);
  for (const id of ids) {
    await tocarJuegoMesa(id);
    await p.waitForSelector('.mesa-elegir');
    for (const [width, height] of [[1333, 776], [1024, 640]]) {
      await p.setViewportSize({ width, height });
      const r = await p.$eval('.empezar-mesa', (b) => { const c = b.getBoundingClientRect(); return { ok: c.top >= 0 && c.left >= 0 && c.bottom <= innerHeight && c.right <= innerWidth, alto: c.height, ancho: c.width }; });
      comprobar(r.ok && r.alto >= 64 && r.ancho >= 64, `${id}: ▶️ no se ve entero a ${width}×${height}`);
    }
    if (process.env.CAPTURAS) { await p.setViewportSize({ width: 1333, height: 776 }); await p.screenshot({ path: path.join(process.env.CAPTURAS, `mesa-elegir-${id}.png`) }); }
    comprobar(!(await p.$('.reglas-mesa[open]')) && (await p.$$('.reglas-mesa li')).length > 0, `${id}: las reglas deben estar, plegadas`);
    await p.setViewportSize(antes);
    await p.click('[aria-label="Volver"]');
    await p.waitForSelector('.mesa-menu');
  }
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('cuatro en línea: la ficha cae y cuatro seguidas ganan (corona en el final)', async () => {
  await abrirMesa('cuatro', [YO, PERSONA]);
  for (const [k, col] of [0, 1, 0, 1, 0, 1, 0].entries()) {
    await tocarHasta(`.columna-cuatro[data-columna="${col}"]`, async () => (await p.$$('.ficha-cuatro')).length > k);
  }
  await p.waitForSelector('.mesa-fin');
  comprobar((await p.$$('.podio-jugador.ganador')).length === 1 && !!(await p.$('.podio-jugador.ganador .corona-mesa')), 'gana el primer jugador');
  await volverAlMenuMesa();
});

await paso('uno contra uno: si gana una ficha sin nombre, la voz no dice «empate»', async () => {
  // Nota de la familia (29 dic.): la corona salía bien, pero con una foto o un personaje sin nombre la voz decía «¡Empate!».
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 });
    c.getContext('2d').fillRect(4, 4, 24, 24);
    await im.guardarImagen('favoritos/sin-nombre', await new Promise((r) => c.toBlob(r, 'image/png')));
  });
  const frases = {};
  for (const [quien, columnas] of [['gana', [0, 1, 0, 1, 2, 1, 2, 1]], ['yo', [0, 1, 0, 1, 0, 1, 0]]]) {
    await abrirMesa('cuatro', [YO, { ficha: 'favoritos/sin-nombre', maquina: false }]);
    for (const [k, col] of columnas.entries()) {
      await tocarHasta(`.columna-cuatro[data-columna="${col}"]`, async () => (await p.$$('.ficha-cuatro')).length > k);
    }
    await p.waitForSelector('.mesa-fin');
    comprobar((await p.$$('.corona-mesa')).length === 1, 'una sola corona');
    frases[quien] = await p.getAttribute('.fin-mesa', 'data-frase');
    await volverAlMenuMesa();
  }
  await p.evaluate(async () => (await import('./core/imagenes.js')).borrarImagen('favoritos/sin-nombre'));
  comprobar(/Ha ganado/.test(frases.gana) && /Has ganado/.test(frases.yo), `con una corona, la voz dice que hay ganador: ${JSON.stringify(frases)}`);
});

await paso('memoria por turnos: pareja = sigue jugando; al acabar, gana quien tiene más', async () => {
  // Sin elegir nada, se empieza con 15 parejas (en casa juega con 15).
  await abrirMesa('memoria-turnos', [YO, PERSONA], { opciones: { cartas: 'dibujos' } });
  comprobar((await p.$$('.carta')).length === 30, 'por defecto deben ser 15 parejas (30 cartas)');
  await volverAlMenuMesa();
  await abrirMesa('memoria-turnos', [YO, PERSONA], { opciones: { cartas: 'dibujos', parejas: 8 } });
  const pares = await p.$$eval('.carta', (c) => c.map((x) => x.dataset.par));
  comprobar(pares.length === 16, `16 cartas (${pares.length})`);
  for (const par of [...new Set(pares)]) {
    for (const i of pares.flatMap((v, k) => (v === par ? [k] : []))) {
      await tocarHasta(`.carta[data-indice="${i}"]`, async () => !!(await p.$(`.carta[data-indice="${i}"].volteada`)));
    }
    // La última pareja termina la partida y la pantalla final puede tapar el tablero antes de mirarlo.
    await p.waitForFunction((v) => document.querySelectorAll(`.carta.pareja[data-par="${v}"]`).length >= 2 || document.querySelector('.mesa-fin'), par);
  }
  await p.waitForSelector('.mesa-fin', { timeout: 20000 });
  comprobar((await p.textContent('.marcador-jugador[data-jugador="0"] .puntos-jugador').catch(() => '6')) !== '', 'puntos');
  await volverAlMenuMesa();
});

await paso('dominó: la ficha que encaja brilla y se pone en la mesa', async () => {
  await abrirMesa('domino', [YO, PERSONA], { opciones: { caras: 'puntos' } });
  await p.waitForSelector('.ficha-mano');
  comprobar((await p.$$('.ficha-mano')).length === 6, '6 fichas para cada uno con 2 jugadores');
  await tocarHasta('.ficha-mano >> nth=0', async () => (await p.$$('.cadena-domino .ficha-domino')).length === 1);
  // Turno del segundo: si alguna encaja, ponerla; si no, coger del montón hasta que encaje.
  await p.waitForTimeout(600);
  for (let k = 0; k < 20 && (await p.$$('.cadena-domino .ficha-domino')).length < 2; k++) {
    const buena = await p.$('.ficha-mano.encaja');
    if (buena) {
      await buena.click();
      if (await p.$('.elegir-punta')) await p.click('.elegir-punta >> nth=0');
    } else await p.click('.monton-domino');
    await p.waitForTimeout(400);
  }
  comprobar((await p.$$('.cadena-domino .ficha-domino')).length === 2, 'la segunda ficha debería estar en la mesa');
  await volverAlMenuMesa();
});

await paso('bingo: la bola se canta, se marca en el cartón y al llenarlo ¡bingo!', async () => {
  await abrirMesa('bingo', [YO], { opciones: { bolas: 'numeros' } });
  for (let k = 0; k < 20 && !(await p.$('.mesa-fin, .carton-bingo.bingo')); k++) {
    await p.click('.bombo-bingo');
    await p.waitForFunction((n) => document.querySelectorAll('.cantada').length >= n, k + 1);
    const v = await p.getAttribute('.bola-bingo', 'data-valor');
    const celda = await p.$(`.celda-bingo[data-valor="${v}"]`);
    if (celda) {
      await celda.click();
      await p.waitForSelector(`.celda-bingo.marcada[data-valor="${v}"]`);
    }
  }
  comprobar((await p.$$('.premio-linea')).length === 1, 'bingo: al completar una fila sale el premio de la línea (una sola vez)');
  const orden = await p.$$eval('.carton-bingo .celda-bingo', (c) => c.map((x) => Number(x.dataset.valor)));
  comprobar(orden.every((v, i) => i === 0 || v > orden[i - 1]), 'bingo: los números del cartón salen ordenados');
  await p.waitForSelector('.mesa-fin');
  await volverAlMenuMesa();
});

await paso('bingo: ninguna casilla se sale de su cartón (3, 4 y 6 jugadores, 12 casillas, hasta el 50)', async () => {
  for (const jugadores of [[YO, TABLET, PERSONA], [YO, TABLET, PERSONA, TABLET], [YO, TABLET, PERSONA, TABLET, PERSONA, TABLET]]) {
    for (const vp of [{ width: 1333, height: 776 }, { width: 1333, height: 800 }]) {
      await p.setViewportSize(vp);
      await abrirMesa('bingo', jugadores, { opciones: { bolas: 'numeros50', carton: 12 } });
      await p.waitForTimeout(400);
      const fuera = await p.$$eval('.carton-bingo', (cs) => cs.flatMap((c, i) => {
        const r = c.getBoundingClientRect();
        return [...c.querySelectorAll('.celda-bingo')].filter((x) => {
          const q = x.getBoundingClientRect();
          return q.left < r.left - 1 || q.right > r.right + 1 || q.top < r.top - 1 || q.bottom > r.bottom + 1;
        }).map((x) => `cartón ${i}: ${x.dataset.valor}`);
      }));
      comprobar(fuera.length === 0, `bingo ${jugadores.length} jugadores ${vp.width}x${vp.height}: casillas fuera del cartón (${fuera.slice(0, 4).join(', ')})`);
      if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `bingo-${jugadores.length}-${vp.height}.png`) });
      await volverAlMenuMesa();
    }
  }
  await p.setViewportSize({ width: 1180, height: 820 });
});

await paso('adivina quién: la respuesta tumba a los que no encajan y se adivina tocando', async () => {
  await abrirMesa('adivina', [YO], { opciones: { secreto: 'tablet' } });
  await p.waitForSelector('.pregunta-adivina');
  comprobar((await p.$$('.personaje-adivina')).length === 24, 'con 6 preguntas hay 24 personajes');
  comprobar(!!(await p.$('.pregunta-adivina[data-pregunta="nina"]')), 'se puede preguntar si es niña');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'adivina-24.png') });
  const secreto = await p.getAttribute('.juego-adivina', 'data-secreto');
  await tocarHasta('.pregunta-adivina[data-pregunta="gafas"]', async () => !!(await p.$('.pregunta-adivina.hecha')));
  await p.waitForFunction(() => document.querySelectorAll('.personaje-adivina.tumbado').length > 0);
  comprobar(!(await p.$(`.personaje-adivina.tumbado[data-personaje="${secreto}"]`)), 'nunca se tumba al personaje secreto');
  await tocarHasta(`.personaje-adivina[data-personaje="${secreto}"]`, async () => !!(await p.$('.personaje-adivina.acertado')));
  await p.waitForSelector('.mesa-fin');
  await volverAlMenuMesa();
});

/** Juega una partida de flota tocando casillas cuando es su turno, hasta la pantalla final. */
async function jugarFlota(captura) {
  let hecha = !process.env.CAPTURAS || !captura;
  for (let k = 0; k < 900 && !(await p.$('.mesa-fin')); k++) {
    if (!hecha && (await p.$$('.mar-flota:not(.mini) .casilla-mar.barco')).length >= 3) {
      await p.waitForTimeout(1500);
      await p.screenshot({ path: path.join(process.env.CAPTURAS, captura) });
      hecha = true;
    }
    // Un barco solo se marca como hundido si lo están todas SUS casillas (no otro del mismo tamaño).
    const mal = await p.$$eval('.barco-puesto.hundido', (l) => l.filter((b) => { const c = b.closest('.mar-flota').querySelectorAll('.casilla-mar'); return !b.dataset.celdas.split('-').every((i) => c[i].classList.contains('hundida')); }).length);
    comprobar(!mal, 'hay un barco marcado como hundido que no lo está');
    const libre = await p.$('.mar-flota.esperando:not(.mini) .casilla-mar:not(.probada)');
    if (libre) await libre.click().catch(() => {});
    else await p.waitForTimeout(150);
  }
  await p.waitForSelector('.mesa-fin', { timeout: 5000 });
}

await paso('hundir la flota: esconder los barcos (girar, recoger, no cabe) y duelo contra la tablet hasta que gana alguien', async () => {
  await abrirMesa('flota', [YO, TABLET], { opciones: { modo: 'duelo', tamano: 4 }, antes: async () => {
    comprobar(!!(await p.$('.opcion-mesa[data-opcion="modo=equipo"]')) && !!(await p.$('.opcion-mesa[data-opcion="tamano=6"]')), 'flota ofrece duelo, equipo y tres tamaños');
  } });
  await p.waitForSelector('.campo-flota.esconder');
  comprobar((await p.$$('.barco-bandeja')).length === 3, 'un mar pequeño tiene 3 barcos');
  const mide = await p.$$eval('.barco-bandeja, .girar-barco, .listo-flota, .casilla-mar', (l) => Math.min(...l.map((b) => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height))));
  comprobar(mide >= 64, `todo lo que se toca mide al menos 64 px (${mide})`);
  // «Listo» sin barcos puestos no avanza.
  await p.click('.listo-flota');
  comprobar(!!(await p.$('.campo-flota.esconder')), 'sin esconder todos los barcos no se puede seguir');
  // Un barco de 2 que no cabe en horizontal en la última columna se gira solo.
  await p.click('.barco-bandeja[data-largo="2"] >> nth=0');
  await p.click('.casilla-mar[data-casilla="3"]');
  comprobar((await p.getAttribute('.juego-flota', 'data-puestos')) === '1', 'el barco puesto en el borde cabe girándolo');
  comprobar((await p.getAttribute('.girar-barco', 'data-vertical')) === '1', 'se queda girado');
  // Tocar un barco puesto lo recoge.
  await p.click('.casilla-mar[data-casilla="3"]');
  comprobar((await p.getAttribute('.juego-flota', 'data-puestos')) === '0', 'tocar un barco puesto lo recoge');
  // Los tres, a mano: 2 en horizontal arriba, 2 en horizontal en la segunda fila, 1 abajo.
  if ((await p.getAttribute('.girar-barco', 'data-vertical')) === '1') await p.click('.girar-barco');
  await p.click('.casilla-mar[data-casilla="0"]');
  await p.click('.casilla-mar[data-casilla="4"]');
  await p.click('.casilla-mar[data-casilla="15"]');
  comprobar((await p.getAttribute('.juego-flota', 'data-puestos')) === '3', 'los tres barcos puestos a mano');
  comprobar((await p.$$('.mar-flota .barco-puesto')).length === 3, 'se ven los tres barcos');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'flota-esconder.png') });
  await p.click('.listo-flota');
  await p.waitForSelector('.campo-flota.buscar');
  comprobar(!(await p.$('.mar-lateral')), 'en el duelo no se enseña el mar propio');
  comprobar((await p.$$('.barco-puesto')).length === 0, 'los barcos del otro no se ven hasta encontrarlos');
  await p.waitForSelector('.mar-flota.esperando');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'flota-buscar.png') });
  await jugarFlota('flota-juego.png');
  await volverAlMenuMesa();
});

await paso('hundir la flota con dibujos de la familia: cada barco va a lo largo de sus casillas sin deformarse (también en vertical)', async () => {
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    const medidas = { 'flota-barco-1': [354, 253], 'flota-barco-2': [477, 311], 'flota-barco-3': [512, 267] };
    for (const [id, [w, h]] of Object.entries(medidas)) {
      const c = new OffscreenCanvas(w, h);
      const x = c.getContext('2d');
      x.fillStyle = '#c0392b'; x.fillRect(0, 0, w, h);
      await im.guardarImagen(`yo/${id}`, await c.convertToBlob({ type: 'image/png' }));
    }
  });
  await abrirMesa('flota', [YO, TABLET], { opciones: { modo: 'duelo', tamano: 6 } });
  await p.waitForSelector('.campo-flota.esconder');
  for (const vp of [{ width: 1333, height: 776 }, { width: 820, height: 1180 }]) {
    await p.setViewportSize(vp);
    await p.click('[aria-label="Barcos al azar"]');
    await p.waitForTimeout(300);
    const malos = await p.$$eval('.mar-flota .barco-puesto', (l) => l.flatMap((b) => {
      const img = b.querySelector('img');
      if (!img) return ['sin imagen'];
      const r = b.getBoundingClientRect(), q = img.getBoundingClientRect();
      const largo = Math.max(r.width, r.height);
      const ql = Math.max(q.width, q.height), qc = Math.min(q.width, q.height);
      // La caja del dibujo es cuadrada (el barco va centrado dentro, en sus proporciones) y tan ancha como largo es el barco.
      const centrado = Math.hypot(r.x + r.width / 2 - q.x - q.width / 2, r.y + r.height / 2 - q.y - q.height / 2) < 3;
      return ql >= largo * 0.8 && ql <= largo * 1.02 && ql - qc < 1.5 && getComputedStyle(img).objectFit === 'contain' && centrado ? [] : [`largo ${b.dataset.largo}: caja ${Math.round(r.width)}x${Math.round(r.height)}, dibujo ${Math.round(q.width)}x${Math.round(q.height)}`];
    }));
    comprobar(malos.length === 0, `${vp.width}x${vp.height}: el dibujo del barco no va bien en sus casillas (${malos.join('; ')})`);
    if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `flota-imagenes-${vp.width}.png`) });
  }
  await p.setViewportSize({ width: 1180, height: 820 });
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    for (const id of ['flota-barco-1', 'flota-barco-2', 'flota-barco-3']) await im.borrarImagen(`yo/${id}`);
  });
  await volverAlMenuMesa();
});

await paso('hundir la flota: juntos contra la tablet (mar propio a un lado, la tablet busca los nuestros)', async () => {
  await abrirMesa('flota', [YO, PERSONA], { opciones: { modo: 'equipo', tamano: 5 }, antes: async () => {
    comprobar(!!(await p.$('.opcion-mesa[data-nivel="lista"]')), 'en «juntos» se elige cómo juega la tablet aunque los dos sean personas');
  } });
  await p.waitForSelector('.campo-flota.esconder');
  comprobar((await p.$$('.barco-bandeja')).length === 4, 'un mar mediano tiene 4 barcos');
  await p.click('[aria-label="Barcos al azar"]');
  comprobar((await p.$$('.mar-flota .barco-puesto')).length === 4, 'los barcos al azar se ven');
  await p.click('.listo-flota');
  await p.waitForSelector('.mar-lateral .mar-flota.mini');
  comprobar((await p.$$('.mar-lateral .barco-puesto')).length === 4, 'nuestro mar enseña nuestros barcos');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'flota-equipo.png') });
  await jugarFlota('flota-juego-equipo.png');
  await volverAlMenuMesa();
});

// En los juegos de pantalla partida, el azar lo decide la prueba (`azarFijo(null)` = el de verdad).
const azarFijo = (v) => p.evaluate((x) => {
  window.azarDeVerdad ||= Math.random;
  window.azarPrueba = x;
  Math.random = () => window.azarPrueba ?? window.azarDeVerdad();
}, v);

await paso('el topo: mitades enfrentadas, la nube solo duerme un segundo, se toca a la vez en las dos, y juntos se llena la barra', async () => {
  await azarFijo(0.05); // nubes en el primer agujero
  await abrirMesa('topo', [YO, PERSONA], { opciones: { modo: 'juntos', ventaja: 'si', agujeros: 6 } });
  comprobar((await p.$$('.mitad')).length === 2 && !!(await p.$('.mitad.girada[data-jugador="1"]')) && !(await p.$('.mitad.girada[data-jugador="0"]')), 'la mitad de enfrente está girada y la suya no');
  const pequenos = await p.$$eval('.agujero', (l) => l.filter((a) => { const c = a.getBoundingClientRect(); return c.width < 64 || c.height < 64; }).length);
  comprobar(pequenos === 0, `${pequenos} agujeros miden menos de 64 px`);
  await p.click('.mitad[data-jugador="0"] .agujero[data-tipo="nube"]');
  await p.waitForSelector('.mitad[data-jugador="0"].dormida');
  comprobar((await p.textContent('.mitad[data-jugador="0"] .puntos-mitad')) === '0', 'la nube no da ni quita puntos');
  await p.waitForSelector('.mitad[data-jugador="0"]:not(.dormida)');
  await azarFijo(0.2); // topos con gorro de fiesta: valen 2
  await p.waitForFunction(() => [0, 1].every((i) => document.querySelector(`.mitad[data-jugador="${i}"] [data-tipo="fiesta"]`)));
  // Dos dedos a la vez, uno en cada mitad (el segundo no es el «principal»: Chrome no le manda click).
  await p.evaluate(() => [0, 1].forEach((i) => document.querySelector(`.mitad[data-jugador="${i}"] [data-tipo="fiesta"]`)
    .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 10 + i, pointerType: 'touch', isPrimary: i === 0 }))));
  comprobar((await p.$$eval('.puntos-mitad', (l) => l.map((x) => x.textContent))).join() === '2,2', 'cada uno suma 2 a la vez');
  await azarFijo(null);
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'topo.png') });
  for (let k = 0; k < 200 && !(await p.$('.mesa-fin')); k++) {
    await p.click('.agujero.fuera:not([data-tipo="nube"])', { timeout: 1500 }).catch(() => {});
  }
  await p.waitForSelector('.mesa-fin');
  comprobar((await p.$$('.podio-jugador.ganador')).length === 2, 'juntos: ganan los dos');
  await volverAlMenuMesa();
  // Duelo contra la tablet: nadie toca, el reloj del centro se acaba y gana la tablet.
  await abrirMesa('topo', [YO, TABLET], { nivel: 'lista', opciones: { modo: 'duelo', tiempo: 45 } });
  comprobar(!(await p.$('.mitad.girada')), 'si enfrente juega la tablet, su mitad no se gira');
  await p.waitForSelector('.mesa-fin', { timeout: 60000 });
  comprobar(!!(await p.$('.podio-jugador:nth-child(2).ganador')) && (await p.$$('.podio-jugador.ganador')).length === 1, 'gana quien más puntos tiene');
  await volverAlMenuMesa();
});

await paso('atrapa la fruta: el calcetín para unos segundos sin quitar nada, el arcoíris vale 2 y gana quien llena la cesta', async () => {
  await azarFijo(0.15); // calcetines
  await abrirMesa('fruta', [YO, PERSONA], { opciones: { modo: 'duelo', meta: 20 } });
  const llenos = () => p.$$eval('.mitad', (l) => l.map((m) => m.querySelectorAll('.hueco-cesta.lleno').length));
  await p.click('.mitad[data-jugador="0"] .fruta[data-tipo="calcetin"]');
  comprobar((await llenos()).join() === '0,0' && !!(await p.$('.mitad.en-pausa[data-jugador="0"] .pausa-fruta')) && !(await p.$('.mitad.en-pausa[data-jugador="1"]')), 'el calcetín para solo a quien lo toca y no le quita nada');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'fruta-pausa.png') });
  await azarFijo(0.25);
  // En pausa no puede atrapar nada, aunque toque una fruta; al acabar, sí.
  await p.waitForSelector('.mitad.en-pausa[data-jugador="0"] .fruta[data-tipo="arcoiris"]');
  await p.evaluate(() => document.querySelector('.mitad[data-jugador="0"] .fruta[data-tipo="arcoiris"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })));
  comprobar((await llenos()).join() === '0,0', 'en pausa no se atrapa nada');
  await p.waitForSelector('.mitad[data-jugador="0"]:not(.en-pausa)');
  await p.click('.mitad[data-jugador="0"] .fruta[data-tipo="arcoiris"] >> nth=-1'); // la última: ninguna otra la tapa
  comprobar((await llenos()).includes(2), 'el arcoíris llena dos huecos');
  await azarFijo(null);
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'fruta.png') });
  // Nota de la familia: en la tablet caían todas pegadas al borde. Cada una entera dentro de su mitad y repartidas por varias calles.
  const vistas = new Set();
  for (let k = 0; k < 14; k++) {
    // De una sola vez (evaluate y no $$eval): entre buscar y medir, una fruta puede llegar abajo y desaparecer.
    for (const { x, dentro } of await p.evaluate(() => [...document.querySelectorAll('.mitad[data-jugador="0"] .fruta')].map((f) => {
      const [a, c] = [f.getBoundingClientRect(), f.closest('.campo-mitad').getBoundingClientRect()];
      return { x: Math.round(a.x), dentro: a.left >= c.left - 1 && a.right <= c.right + 1 };
    }))) { vistas.add(x); comprobar(dentro, 'una fruta se sale por el borde'); }
    await p.waitForTimeout(250);
  }
  comprobar(vistas.size >= 2, `las frutas caen por varias calles (${[...vistas]})`);
  for (let k = 0; k < 120 && !(await p.$('.mesa-fin')); k++) {
    await p.click('.mitad[data-jugador="0"] .fruta:is([data-tipo="fruta"], [data-tipo="arcoiris"]) >> nth=-1', { timeout: 1500 }).catch(() => {});
  }
  await p.waitForSelector('.mesa-fin');
  comprobar((await p.$$('.podio-jugador.ganador')).length === 1, 'gana quien llena antes su cesta');
  await volverAlMenuMesa();
  // La velocidad se elige al empezar: con «tranquila», cada fruta tarda bastante más que con «muy rápida».
  const vive = async (velocidad) => {
    await abrirMesa('fruta', [YO, PERSONA], { antes: async () => {
      comprobar((await p.$$('[data-opcion^="velocidad="]')).length === 3 && !!(await p.$('[data-opcion="velocidad=rapida"].elegido')), 'tres velocidades, y de entrada la rápida');
      if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'fruta-opciones.png') });
      await p.click(`[data-opcion="velocidad=${velocidad}"]`);
    } });
    await p.waitForSelector('.fruta');
    const ms = await p.evaluate(() => new Promise((r) => {
      const [f, t] = [[...document.querySelectorAll('.fruta')].at(-1), performance.now()];
      const mirar = () => (f.isConnected ? setTimeout(mirar, 30) : r(performance.now() - t));
      mirar();
    }));
    await volverAlMenuMesa();
    return ms;
  };
  const [lenta, veloz] = [await vive('tranquila'), await vive('veloz')];
  comprobar(lenta > veloz * 1.5, `la velocidad se nota (${Math.round(lenta)} ms y ${Math.round(veloz)} ms)`);
});

await paso('parchís: el tablero de siempre; se sale con cualquier número, la ficha que puede mover bota y se toca, y la partida acaba', async () => {
  await abrirMesa('parchis', [YO, TABLET], { opciones: { fichas: 1 } });
  comprobar((await p.$$('.casilla-parchis')).length === 68 && (await p.$$('.casilla-parchis.segura')).length === 12, 'el tablero tiene 68 casillas y 12 estrellas');
  comprobar((await p.$$('.pasillo-parchis')).length === 28 && (await p.$$('.meta-parchis')).length === 4, 'cuatro pasillos de siete casillas y cuatro metas');
  const pequenas = await p.$$eval('.ficha-parchis', (l) => l.filter((f) => f.getBoundingClientRect().width < 63.5).length);
  comprobar(pequenas === 0, 'las fichas miden al menos 64 px');
  let tiradas = 0;
  await azarFijo(0.7); // cincos: juegan los dos por turnos
  for (let k = 0; k < 3000 && !(await p.$('.mesa-fin')); k++) {
    if (await p.$('.dado.esperando')) {
      // Seises, pero solo en su turno (si le salieran a la tablet, tiraría sin parar hasta ganar); al final, el número exacto para entrar.
      const falta = 72 - Number(await p.getAttribute('.ficha-parchis[data-jugador="0"]', 'data-progreso'));
      if (tiradas >= 3) await azarFijo((Math.min(6, falta) - 0.5) / 6);
      await p.click('.dado.esperando', { timeout: 1000 }).catch(() => {});
      continue;
    }
    const puede = await p.$('.ficha-parchis.puede');
    if (puede) {
      const [antes, dado] = [Number(await puede.getAttribute('data-progreso')), Number(await p.getAttribute('.dado', 'data-valor'))];
      await p.click('.ficha-parchis.puede');
      await p.waitForFunction(([a, d]) => document.querySelector('.mesa-fin') || Number(document.querySelector('.ficha-parchis[data-jugador="0"]')?.dataset.progreso) >= Math.min(72, a + d), [antes, dado]);
      tiradas++;
      if (tiradas === 3) {
        comprobar(Number(await p.getAttribute('.ficha-parchis[data-jugador="1"]', 'data-progreso')) >= 5, 'la tablet también mueve su ficha');
        if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'parchis.png') });
      }
      continue;
    }
    await p.waitForTimeout(100);
  }
  await p.waitForSelector('.mesa-fin');
  await azarFijo(null);
  comprobar(tiradas >= 12 && (await p.$$('.podio-jugador.ganador')).length === 1, `alguien mete su ficha y gana (${tiradas} tiradas)`);
  await volverAlMenuMesa();
});

await paso('las diferencias: un toque en otro sitio no pasa nada, la bombilla señala, se rodea en las dos láminas y tras tres ganan todos', async () => {
  await abrirMesa('diferencias', [YO, PERSONA], { opciones: { cuantas: 3 } });
  const escenas = new Set();
  const tocarEn = async (lamina, [x, y]) => {
    const c = await (await p.$$('.lamina-diferencias'))[lamina].boundingBox();
    // La lámina puede tener aire alrededor (se ajusta sin deformarse).
    const esc = Math.min(c.width / 400, c.height / 340);
    await p.mouse.click(c.x + (c.width - 400 * esc) / 2 + x * esc, c.y + (c.height - 340 * esc) / 2 + y * esc);
  };
  for (let n = 0; n < 3; n++) {
    await p.waitForFunction((v) => { const z = document.querySelector('.juego-diferencias'); return z?.dataset.escena && !v.includes(z.dataset.escena); }, [...escenas]);
    escenas.add(await p.getAttribute('.juego-diferencias', 'data-escena'));
    const dif = JSON.parse(await p.getAttribute('.juego-diferencias', 'data-diferencias'));
    comprobar(dif.length === 3 && (await p.$$('.estrella-diferencia')).length === 3, 'tres diferencias, tres estrellas');
    if (n === 0) {
      const lejos = [];
      for (let x = 20; x < 400; x += 20) for (let y = 20; y < 340; y += 20) if (dif.every((d) => d.puntos.every(([a, b]) => Math.hypot(a - x, b - y) > d.radio + 15))) lejos.push([x, y]);
      await tocarEn(0, lejos[0]);
      comprobar(!(await p.$('.estrella-diferencia.lograda')) && !(await p.$('.aro-diferencia')), 'tocar donde no es no cambia nada');
      await p.click('[aria-label="Pista"]');
      comprobar((await p.$$('.pista-diferencia')).length === 2, 'la pista se ve en las dos láminas');
    }
    for (const [k, d] of dif.entries()) {
      await tocarEn(k % 2, d.puntos[k % 2]);
      comprobar((await p.$$('.aro-diferencia')).length === 2 * (k + 1), `la diferencia ${d.id} (${d.tipo}) se rodea en las dos`);
    }
    if (n === 0 && process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'diferencias.png') });
  }
  await p.waitForSelector('.mesa-fin');
  comprobar((await p.$$('.podio-jugador.ganador')).length === 2, 'ganan todos');
  await volverAlMenuMesa();
});

await paso('juegos nuevos con dibujos de la familia: el topo, la bota, el icono del juego y el fondo de una escena', async () => {
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    const c = Object.assign(document.createElement('canvas'), { width: 400, height: 340 });
    c.getContext('2d').fillRect(0, 0, 400, 340);
    const blob = await new Promise((r) => c.toBlob(r, 'image/webp'));
    for (const id of ['topo-normal', 'fruta-bota', 'mesa-topo', 'escena-jardin', 'escena-mar', 'escena-juguetes', 'escena-espacio']) await im.guardarImagen(im.claveYo(id), blob);
  });
  try {
    await azarFijo(0.5);
    await abrirMesa('topo', [YO, PERSONA], { opciones: { modo: 'juntos' }, antes: async () => comprobar(!!(await p.$('.titulo-juego-mesa .icono-imagen img')), 'el icono del juego es el de la familia (aunque el juego tenga el suyo)') });
    await p.waitForSelector('.agujero[data-tipo="topo"] .topo img');
    await volverAlMenuMesa();
    await azarFijo(0.05);
    await abrirMesa('fruta', [YO, PERSONA]);
    await p.waitForSelector('.fruta[data-tipo="bota"] > img');
    await volverAlMenuMesa();
    await azarFijo(null);
    await abrirMesa('diferencias', [YO], { opciones: { cuantas: 5 } });
    await p.waitForSelector('.lamina-diferencias image[href^="blob:"]', { state: 'attached' });
    const dif = JSON.parse(await p.getAttribute('.juego-diferencias', 'data-diferencias'));
    comprobar(dif.length === 5 && dif.every((d) => d.tipo !== 'color'), 'con el fondo de la familia no se piden cambios de color del fondo');
    await volverAlMenuMesa();
  } finally {
    await azarFijo(null);
    await p.evaluate(async () => {
      const im = await import('./core/imagenes.js');
      for (const id of ['topo-normal', 'fruta-bota', 'mesa-topo', 'escena-jardin', 'escena-mar', 'escena-juguetes', 'escena-espacio']) await im.borrarImagen(im.claveYo(id));
    });
  }
});

await paso('hundir la flota con los barcos de la familia: sin deformar, también en los botones, y el mar no tapa a los jugadores', async () => {
  const ids = ['flota-barco-1', 'flota-barco-2', 'flota-barco-3'];
  await p.evaluate(async (l) => {
    const im = await import('./core/imagenes.js');
    const c = Object.assign(document.createElement('canvas'), { width: 300, height: 300 });
    c.getContext('2d').fillRect(0, 75, 300, 150);
    const blob = await new Promise((r) => c.toBlob(r, 'image/webp'));
    for (const id of l) await im.guardarImagen(im.claveYo(id), blob);
  }, ids);
  try {
    await abrirMesa('flota', [YO, TABLET], { opciones: { modo: 'duelo', tamano: 6 } });
    await p.click('[aria-label="Barcos al azar"]');
    await p.waitForSelector('.barco-puesto img');
    const m = await p.evaluate(() => {
      const cajas = (s) => [...document.querySelectorAll(s)].map((x) => x.getBoundingClientRect());
      const mar = document.querySelector('.mar-flota').getBoundingClientRect();
      return { deformes: cajas('.barco-puesto img, .bandeja-barcos img, .girar-barco img').filter((c) => c.width < 20 || Math.abs(c.width - c.height) > 1.5).length,
        puestos: cajas('.barco-puesto img').length, botones: cajas('.bandeja-barcos img').length, giro: cajas('.girar-barco img').length,
        tapa: cajas('.marcador-jugador').some((c) => c.bottom > mar.top), cabe: mar.bottom <= innerHeight };
    });
    comprobar(m.deformes === 0 && m.puestos === 6 && m.botones === 6 && m.giro === 1, `barcos sin deformar: ${JSON.stringify(m)}`);
    comprobar(!m.tapa && m.cabe, `el mar cabe entero bajo los jugadores: ${JSON.stringify(m)}`);
    await volverAlMenuMesa();
  } finally {
    await p.evaluate(async (l) => { const im = await import('./core/imagenes.js'); for (const id of l) await im.borrarImagen(im.claveYo(id)); }, ids);
  }
});

await paso('carrera de laberintos: el dado dice cuántos pasos y se va a una casilla que brilla', async () => {
  await abrirMesa('carrera', [YO], { opciones: { tamano: 'pequeno' } });
  const antes = await p.$eval('.ficha-carrera', (f) => f.style.left + f.style.top);
  comprobar((await p.$$('.cosa-carrera')).length >= 4, 'la carrera trae estrellas y cohetes por el camino');
  await tocarHasta('.dado', async () => !!(await p.$('.alcanzable')));
  const n = Number(await p.getAttribute('.dado', 'data-valor'));
  comprobar((await p.$$('.alcanzable')).length >= 1 && (await p.$$('.alcanzable')).length <= 4 * n, 'casillas alcanzables');
  // De verdad tocable: en el centro de cada casilla que brilla, lo que hay encima es la zona de toque (no el 💎, una pared ni una ficha).
  const tapadas = await p.$$eval('.alcanzable', (l) => l.filter((r) => {
    const b = r.getBoundingClientRect();
    return !document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.classList.contains('toque-carrera');
  }).length);
  comprobar(tapadas === 0, `${tapadas} casillas que brillan están tapadas y no se pueden tocar`);
  await p.click('.toque-carrera >> nth=-1'); // clic real (sin forzar): comprueba que el toque llega
  await p.waitForFunction((a) => { const f = document.querySelector('.ficha-carrera'); return f.style.left + f.style.top !== a; }, antes);
  await volverAlMenuMesa();
});

await paso('jugamos en familia: el icono del juego, el de una opción y una ficha se cambian por dibujos de la familia', async () => {
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  await entrarFamilia('imagenes');
  await p.click('text=Abrir mis imágenes');
  await p.waitForSelector('#seccion-yo');
  const png = await readFile(path.join(RAIZ, 'icons', 'icono-512.png'));
  const [varias] = await Promise.all([p.waitForEvent('filechooser'), p.click('.anadir-poses')]);
  await varias.setFiles([
    { name: 'mesa-carrera.png', mimeType: 'image/png', buffer: png },
    { name: 'mesa-op-cohete.png', mimeType: 'image/png', buffer: png },
    { name: 'ficha-unicornio.png', mimeType: 'image/png', buffer: png },
  ]);
  await p.waitForSelector('#seccion-yo .informe-yo:not(:empty)');
  const informe = await p.textContent('#seccion-yo .informe-yo');
  comprobar(/\(3\): /.test(informe), `informe de iconos de la mesa: ${informe}`);
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  await p.click('[aria-label="Jugamos en familia"]');
  await p.waitForSelector('.mesa-menu');
  await p.click('.grupo-mesa[data-juegos~="carrera"]');
  comprobar(!!(await p.$('[data-juego-mesa="carrera"] .icono-mesa.icono-imagen img')), 'el icono de la carrera debe ser el dibujo de la familia');
  await p.click('.grupo-mesa[data-juegos~="oca"]');
  comprobar(await p.$('[data-juego-mesa="oca"]') && !(await p.$('[data-juego-mesa="oca"] .icono-mesa.icono-imagen')), 'los demás juegos siguen con su emoji');
  await tocarJuegoMesa('carrera');
  await p.waitForSelector('.mesa-elegir');
  comprobar(!!(await p.$('[data-opcion="cosas=si"] .icono-opcion.icono-imagen img')), 'el icono de la opción del cohete debe ser el dibujo de la familia');
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    for (const k of ['mesa-carrera', 'mesa-op-cohete', 'ficha-unicornio']) await im.borrarImagen(`yo/${k}`);
  });
  await p.click('[aria-label="Volver"]');
  await p.waitForSelector('.mesa-menu');
});

await paso('puzle en equipo: cada pieza a su sitio (la equivocada vuelve) y todos ganan', async () => {
  await abrirMesa('puzle', [YO], { opciones: { piezas: 2 } });
  await p.click('.imagen-puzle >> nth=0');
  await p.waitForSelector('.bandeja-puzle .pieza-puzle');
  const arrastrar = async (pieza, hueco) => {
    const a = await (await p.$(`.bandeja-puzle .pieza-puzle[data-pieza="${pieza}"]`)).boundingBox();
    const b = await (await p.$(`.hueco-puzle[data-pieza="${hueco}"]`)).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
    await p.mouse.up();
  };
  await p.waitForSelector('.marcador-jugador.turno');
  await p.waitForTimeout(800);
  await arrastrar(0, 3);
  comprobar(!!(await p.$('.bandeja-puzle .pieza-puzle[data-pieza="0"]')), 'una pieza en un sitio que no es el suyo vuelve a la bandeja');
  for (const k of [0, 1, 2, 3]) {
    for (let t = 0; t < 6 && !(await p.$(`.hueco-puzle.lleno[data-pieza="${k}"]`)); t++) {
      if (await p.$(`.bandeja-puzle .pieza-puzle[data-pieza="${k}"]`)) await arrastrar(k, k);
      await p.waitForTimeout(400);
    }
    await p.waitForSelector(`.hueco-puzle.lleno[data-pieza="${k}"]`, { timeout: 3000 });
    await p.waitForTimeout(300);
  }
  await p.waitForSelector('.mesa-fin');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('escaleras y toboganes: tocar el dado mueve la ficha (y la tablet tira sola)', async () => {
  await abrirMesa('escaleras', [YO, TABLET]);
  await tocarHasta('.dado', () => p.evaluate(() => document.querySelector('.marcador-jugador[data-jugador="1"]').classList.contains('turno')), 80);
  // La tablet tira sola y el turno vuelve a la persona.
  await p.waitForFunction(() => document.querySelector('.marcador-jugador[data-jugador="0"]').classList.contains('turno'), null, { timeout: 20000 });
  // El camino es largo (48 casillas) y tiene casillas de premio y de tropiezo que se pueden tocar (la meta también).
  comprobar((await p.$$('.casilla-escaleras')).length === 48, 'el tablero de escaleras debería tener 48 casillas');
  comprobar((await p.$$('.casilla-escaleras.tipo-otra, .casilla-escaleras.tipo-avanza')).length >= 4, 'faltan casillas de premio');
  comprobar((await p.$$('.casilla-escaleras.tipo-retrocede, .casilla-escaleras.tipo-pierde')).length >= 4, 'faltan casillas de tropiezo');
  // Al girar la tablet el tablero se vuelve a dibujar entero y las fichas siguen encima.
  const antesDeGirar = p.viewportSize();
  await p.setViewportSize({ width: 820, height: 1180 });
  await p.waitForTimeout(300);
  comprobar((await p.$$('.casilla-escaleras')).length === 48 && (await p.$$('.tablero-dibujado > svg')).length === 1, 'al girar la tablet hay un solo tablero, entero');
  await p.setViewportSize(antesDeGirar);
  await p.waitForTimeout(300);
  await p.click('.casilla-escaleras[data-casilla="48"]');
  await p.click('.casilla-escaleras.tipo-otra >> nth=0');
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('la oca: tablero de 63 casillas con ocas, puentes, posada…, y la tablet juega', async () => {
  await abrirMesa('oca', [YO, TABLET]);
  await p.waitForSelector('.casilla-escaleras[data-casilla="63"]', { state: 'attached' }); // el tablero se pinta un instante después de abrirse
  comprobar((await p.$$('.casilla-escaleras')).length === 63, 'el tablero de la oca debería tener 63 casillas');
  comprobar((await p.$$('.casilla-escaleras.tipo-oca')).length === 13, 'deberían verse 13 ocas');
  for (const t of ['puente', 'dados', 'posada', 'pozo', 'carcel', 'laberinto', 'dragon']) comprobar(!!(await p.$(`.casilla-escaleras.tipo-${t}`)), `falta la casilla ${t}`);
  await p.click('.casilla-escaleras.tipo-oca >> nth=0');
  // ❓: qué hace cada casilla con consecuencias (las ocho y la meta), en letra y en voz; mientras está abierta, la partida espera.
  await p.click('[aria-label="Qué hace cada casilla"]');
  comprobar((await p.$$('.casilla-ayuda')).length === 9, 'la ayuda explica las ocho casillas especiales y la meta');
  const ayudaMal = await p.$$eval('.casilla-ayuda', (l) => l.filter((b) => { const c = b.getBoundingClientRect(); return c.height < 64 || c.left < 0 || c.right > innerWidth || !b.querySelector('.icono-casilla').innerHTML; }).length);
  comprobar(ayudaMal === 0, `${ayudaMal} casillas de la ayuda no caben o no tienen dibujo`);
  await p.click('.casilla-ayuda >> nth=3');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'oca-ayuda.png') });
  await p.click('[aria-label="Cerrar"]');
  comprobar(!(await p.$('.ayuda-casillas')), 'la ayuda se cierra');
  // Si la persona cae en una oca, un puente o un dado, tira otra vez: se toca el dado hasta que le llega el turno a la tablet.
  await tocarHasta('.dado', () => p.evaluate(() => document.querySelector('.marcador-jugador[data-jugador="1"]').classList.contains('turno')), 80);
  await p.waitForFunction(() => document.querySelector('.marcador-jugador[data-jugador="0"]').classList.contains('turno') || document.querySelector('.mesa-fin'), null, { timeout: 30000 });
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('contar: arrastrar a la cesta, con ayuda si no coincide', async () => {
  await p.click('[aria-label="Números del 1 al 20"]');
  await p.click('[aria-label="contar"]');
  for (let q = 0; !(await p.$('.fin')); q++) {
    await p.waitForSelector('.juego-contar');
    const n = Number(await p.getAttribute('.juego-contar', 'data-objetivo'));
    if (q === 0) {
      // Pulsar «ya está» sin nada en la cesta: se ayuda, sin castigo, y la 2.ª vez aparece el número.
      await p.click('[aria-label="Ya está"]');
      await p.waitForTimeout(500);
      await p.click('[aria-label="Ya está"]');
      await p.waitForSelector('.objetivo:not([hidden])', { timeout: 10000 });
      comprobar((await p.textContent('.objetivo')) === String(n), 'el número de la ayuda no coincide con lo pedido');
    }
    if (q === 1) {
      // Tocar un objeto lo mete en la cesta; tocarlo dentro, lo devuelve.
      await p.click('.mesa .objeto >> nth=0');
      comprobar((await p.locator('.cesta-contenido .objeto').count()) === 1, 'tocar no mete el objeto en la cesta');
      await p.waitForTimeout(120); // un segundo toque, aunque sea rápido
      await p.click('.cesta-contenido .objeto');
      comprobar((await p.locator('.cesta-contenido .objeto').count()) === 0, 'tocar dentro no lo devuelve');
    }
    await llenarCesta(n);
    comprobar((await p.textContent('.cuenta')) === String(n), 'el número grande no coincide con lo que hay en la cesta');
    await p.click('[aria-label="Ya está"]');
    await p.waitForSelector('.cesta.bien');
    await p.waitForFunction(() => !document.querySelector('.cesta.bien') || document.querySelector('.fin'), null, { timeout: 15000 });
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('memoria: un fallo a propósito, las cartas se vuelven a tapar y se completan las parejas', async () => {
  await p.click('[aria-label="Letras"]');
  await p.click('[aria-label="memoria"]');
  // En Letras y Vocales no se elige modo: la memoria es solo de letras (nunca de personajes ni dibujos).
  comprobar(!(await p.$('.opcion-memoria')), 'Letras no debe ofrecer parejas de imágenes');
  await p.waitForSelector('.tablero');
  const pares = await p.$$eval('.carta', (c) => c.map((x) => x.dataset.par));
  const ids = [...new Set(pares)];
  comprobar(ids.length >= 2 && ids.length * 2 === pares.length, 'cada ítem debe tener exactamente dos cartas');
  comprobar([4, 6, 10, 15].includes(ids.length), `parejas según el nivel (hay ${ids.length})`);
  const textos = await p.$$eval('.carta', (c) => c.map((x) => x.dataset.par + '|' + x.textContent.trim()));
  comprobar(textos.every((t) => !/[\u{1F300}-\u{1FAFF}]/u.test(t)), 'en Letras las parejas son la misma letra, sin animales');
  const indices = (id) => pares.flatMap((v, i) => (v === id ? [i] : []));
  await p.locator('.carta').nth(indices(ids[0])[0]).click();
  await p.locator('.carta').nth(indices(ids[1])[0]).click();
  await p.waitForSelector('.carta.volteada');
  await p.waitForFunction(() => !document.querySelector('.carta.volteada'), null, { timeout: 6000 });
  for (const id of ids) {
    const [a, b] = indices(id);
    await p.locator('.carta').nth(a).click();
    await p.locator('.carta').nth(b).click();
    await p.waitForSelector(`.carta.pareja[data-par="${id}"]`);
    await p.waitForTimeout(300);
  }
  await p.waitForSelector('.fin', { timeout: 20000 });
  await p.click('[aria-label="Inicio"]');
});

await paso('un dibujo sobre fondo blanco se sube recortado por su forma (esquinas transparentes, el blanco de dentro se queda)', async () => {
  const r = await p.evaluate(async () => {
    const { quitarFondoBlanco } = await import('./ui/recortar.js');
    const c = document.createElement('canvas');
    c.width = c.height = 200;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 200, 200);
    g.fillStyle = '#e53935'; g.beginPath(); g.arc(100, 100, 80, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(100, 100, 25, 0, 7); g.fill(); // un ojo blanco dentro
    const bmp = await createImageBitmap(c);
    const o = quitarFondoBlanco(bmp);
    if (!o) return { ok: false };
    const a = (x, y) => o.getContext('2d').getImageData(x, y, 1, 1).data[3];
    // una foto normal (sin borde blanco) no se toca
    const f = document.createElement('canvas'); f.width = f.height = 100;
    const gf = f.getContext('2d'); gf.fillStyle = '#4caf50'; gf.fillRect(0, 0, 100, 100);
    return { ok: true, esquina: a(2, 2), cuerpo: a(40, 100), ojo: a(100, 100), foto: quitarFondoBlanco(await createImageBitmap(f)) };
  });
  comprobar(r.ok && r.esquina === 0 && r.cuerpo === 255 && r.ojo === 255 && r.foto === null, `recorte del fondo blanco: ${JSON.stringify(r)}`);
});

await paso('memoria en Palabras: letras, palabras, sílabas y abc (sin personajes)', async () => {
  for (const modo of ['normal', 'palabras', 'silabas', 'minusculas']) {
    await p.click('[aria-label="Primeras palabras"]');
    await p.waitForSelector('.elegir-juego');
    await p.click('.elegir-juego [aria-label="memoria"]');
    await p.waitForSelector('.opcion-memoria');
    comprobar(!(await p.$('.opcion-memoria[data-modo="imagenes"]')), 'Palabras no ofrece parejas de personajes');
    comprobar((await p.$$('.opcion-memoria')).length === 4, 'Palabras ofrece cuatro maneras de jugar');
    await p.click(`.opcion-memoria[data-modo="${modo}"]`);
    await p.waitForSelector('.tablero');
    const pares = await p.$$eval('.carta', (c) => c.map((x) => x.dataset.par));
    const ids = [...new Set(pares)];
    comprobar(ids.length >= 2 && ids.length * 2 === pares.length, `${modo}: cada ítem debe tener dos cartas`);
    const indices = (id) => pares.flatMap((v, i) => (v === id ? [i] : []));
    for (const id of ids) {
      const [x, y] = indices(id);
      await p.locator('.carta').nth(x).click();
      await p.locator('.carta').nth(y).click();
      await p.waitForSelector(`.carta.pareja[data-par="${id}"]`);
      await p.waitForTimeout(300);
      const sale = await p.$$eval(`.carta[data-par="${id}"] .frente .v-texto`, (t) => t.filter((x) => x.scrollWidth > x.closest('.cara').clientWidth + 1)
        .map((x) => `${x.textContent} ${x.scrollWidth}>${x.closest('.cara').clientWidth}`));
      comprobar(sale.length === 0, `${modo}: la palabra debe caber en su carta (${sale.join(', ')})`);
    }
    await p.waitForSelector('.fin', { timeout: 20000 });
    await p.click('[aria-label="Inicio"]');
  }
});

await paso('unir: letra con su dibujo, con un fallo a propósito y las líneas de las parejas', async () => {
  await p.click('[aria-label="Vocales"]');
  await p.waitForSelector('.elegir-juego');
  await p.click('.elegir-juego [aria-label="unir"]');
  await p.waitForSelector('.juego-unir .unir-carta');
  const ids = await p.$$eval('.unir-columna:first-child .unir-carta', (c) => c.map((x) => x.dataset.par));
  comprobar(ids.length >= 3, 'unir: al menos tres parejas');
  // Fallo a propósito: la primera de la izquierda con la que no es su pareja.
  await p.click(`.unir-carta[data-lado="a"][data-par="${ids[0]}"]`);
  await p.click(`.unir-carta[data-lado="b"][data-par="${ids[1]}"]`);
  await p.waitForTimeout(700);
  comprobar((await p.$$('.unir-carta.unida')).length === 0, 'unir: un fallo no une nada');
  for (const id of ids) {
    await p.click(`.unir-carta[data-lado="a"][data-par="${id}"]`);
    await p.click(`.unir-carta[data-lado="b"][data-par="${id}"]`);
    await p.waitForFunction((x) => document.querySelectorAll('.unir-carta.unida').length >= 2 * x || document.querySelector('.fin'), ids.indexOf(id) + 1);
    if (id !== ids.at(-1)) {
      await p.waitForTimeout(250);
      comprobar((await p.$$('.unir-lineas line')).length === ids.indexOf(id) + 1, 'unir: una línea por pareja unida');
    }
  }
  await p.waitForSelector('.fin', { timeout: 20000 });
  await p.click('[aria-label="Inicio"]');
});

/** Abre un juego de una asignatura desde el inicio (si la asignatura tiene varios, toca el icono del juego). */
async function abrirJuego(asignatura, juego) {
  await p.click(`[aria-label="${asignatura}"]`);
  await p.waitForSelector('.elegir-juego');
  await p.click(`.elegir-juego [aria-label="${juego}"]`);
}

/** Mueve el ratón por una lista de puntos de pantalla con el botón pulsado (como un dedo o el S Pen). */
async function trazarPor(puntos, { pasos = 3, alPunto } = {}) {
  await p.mouse.move(puntos[0][0], puntos[0][1]);
  await p.mouse.down();
  for (let k = 1; k < puntos.length; k++) {
    const [x0, y0] = puntos[k - 1];
    const [x1, y1] = puntos[k];
    // Movimiento continuo, como un dedo o un lápiz: pasos de unos 14 píxeles como máximo.
    const n = Math.max(pasos, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 14));
    for (let s = 1; s <= n; s++) await p.mouse.move(x0 + ((x1 - x0) * s) / n, y0 + ((y1 - y0) * s) / n);
    await alPunto?.(k, puntos);
  }
  await p.mouse.up();
}

await paso('trazar: seguir el camino, salirse a propósito sin castigo y llegar a la meta', async () => {
  await abrirJuego('Trazos y laberintos', 'trazar');
  let salio = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.lienzo-trazo');
    const { id, trazos } = await p.evaluate(async () => {
      const id = document.querySelector('.juego-trazar').dataset.item;
      const a = await (await fetch('content/infantil-4/trazos.json')).json();
      const m = document.querySelector('.lienzo-trazo').getScreenCTM();
      return { id, trazos: a.items.find((i) => i.id === id).trazos.map((t) => t.map(([x, y]) => [x * m.a + m.e, y * m.d + m.f])) };
    });
    for (const t of trazos) {
      await trazarPor(t, {
        pasos: 2,
        alPunto: async (k) => {
          if (!salio && k === Math.floor(t.length / 2)) {
            // Se sale del camino y vuelve: no debe pasar nada malo y el trazo sigue donde estaba.
            salio = true;
            await p.mouse.move(t[k][0] + 260, t[k][1] + 260);
            await p.mouse.move(t[k][0], t[k][1]);
          }
        },
      });
    }
    await p.waitForFunction((id) => document.querySelector('.fin') || document.querySelector('.juego-trazar')?.dataset.item !== id, id, { timeout: 15000 });
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('laberinto: la ficha sigue el lápiz por los pasillos, no atraviesa paredes y llega a la meta', async () => {
  await abrirJuego('Trazos y laberintos', 'laberinto');
  let paredes = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.lienzo-laberinto');
    const { camino, pantalla } = await p.evaluate(() => {
      const d = document.querySelector('.juego-laberinto').dataset;
      const m = document.querySelector('.lienzo-laberinto').getScreenCTM();
      const cols = Number(d.cols);
      const camino = JSON.parse(d.camino);
      const centro = (c) => [((c % cols) * 10 + 5) * m.a + m.e, (Math.floor(c / cols) * 10 + 5) * m.d + m.f];
      return { camino, pantalla: camino.map(centro) };
    });
    if (!paredes) {
      // Coger la ficha y saltar con el puntero hasta la meta, atravesando paredes: la ficha no debe moverse
      // (un salto único, sin pasos intermedios, para que el resultado no dependa de la velocidad de la máquina).
      paredes = true;
      if (camino.length > 4) {
        await p.mouse.move(pantalla[0][0], pantalla[0][1]);
        await p.mouse.down();
        await p.mouse.move(pantalla.at(-1)[0], pantalla.at(-1)[1], { steps: 1 });
        await p.mouse.up();
        const casillas = (await p.getAttribute('.lab-rastro', 'points')).trim().split(/\s+/).length;
        comprobar(casillas === 1, `la ficha atravesó paredes (${casillas} casillas recorridas)`);
      }
    }
    await trazarPor(pantalla, { pasos: 4 });
    await p.waitForFunction((c) => document.querySelector('.fin') || document.querySelector('.juego-laberinto')?.dataset.camino !== c,
      JSON.stringify(camino), { timeout: 15000 });
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('unir puntos: un toque equivocado ayuda, se arrastra y se toca en orden, y aparece el dibujo', async () => {
  await abrirJuego('Trazos y laberintos', 'unir-puntos');
  for (let q = 0; !(await p.$('.fin')); q++) {
    await p.waitForSelector('.lienzo-puntos');
    const { id, pts } = await p.evaluate(() => {
      const m = document.querySelector('.lienzo-puntos').getScreenCTM();
      return {
        id: document.querySelector('.juego-puntos').dataset.item,
        pts: [...document.querySelectorAll('.pt-punto circle')].map((c) => [c.cx.baseVal.value * m.a + m.e, c.cy.baseVal.value * m.d + m.f]),
      };
    });
    let desde = 0;
    if (q === 0) {
      await p.mouse.click(pts[0][0], pts[0][1]);
      await p.mouse.click(pts[2][0], pts[2][1]); // equivocado: late el siguiente (ayuda), sin castigo
      await p.waitForSelector('.pt-punto.siguiente');
      await trazarPor([pts[0], pts[1]], { pasos: 8 }); // arrastrar del 1 al 2
      desde = 2;
    }
    for (let k = desde; k < pts.length; k++) await p.mouse.click(pts[k][0], pts[k][1]);
    await p.waitForSelector('.pt-relleno.visible');
    await p.waitForFunction((id) => document.querySelector('.fin') || document.querySelector('.juego-puntos')?.dataset.item !== id, id, { timeout: 15000 });
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('clasificar: un dibujo a la caja equivocada vuelve a la mesa y todos acaban en su caja', async () => {
  await abrirJuego('Vocales', 'clasificar');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    if (!(await p.$('.pieza:not(.colocada)'))) {
      await p.waitForTimeout(100);
      continue;
    }
    const pieza = p.locator('.pieza:not(.colocada)').first();
    const dueno = await pieza.getAttribute('data-dueno');
    const cajas = await p.$$eval('.caja-clasif', (c) => c.map((x) => x.dataset.caja));
    const antes = await p.locator('.pieza:not(.colocada)').count();
    const destino = fallado ? dueno : cajas.find((c) => c !== dueno);
    const b = await pieza.boundingBox();
    const caja = await p.locator(`.caja-clasif[data-caja="${destino}"]`).boundingBox();
    await trazarPor([[b.x + b.width / 2, b.y + b.height / 2], [caja.x + caja.width / 2, caja.y + caja.height / 2]], { pasos: 8 });
    await p.waitForTimeout(120);
    if (!fallado) {
      comprobar((await p.locator('.pieza:not(.colocada)').count()) === antes, 'un dibujo se quedó en la caja equivocada');
      fallado = true;
    }
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('palabras: una letra equivocada vuelve, y arrastrando o tocando se forma la palabra', async () => {
  await abrirJuego('Primeras palabras', 'palabras'); // ahora tiene dos juegos: palabras y sílabas
  for (let q = 0; ; q++) {
    await p.waitForSelector('.hueco-letra:not(.lleno), .fin', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const esperadas = await p.$$eval('.hueco-letra', (h) => h.map((x) => x.dataset.esperada));
    if (q === 0) {
      const mala = p.locator('.ficha-letra:not(.puesta)').filter({ hasNotText: esperadas[0] }).first();
      const mb = await mala.boundingBox();
      const hb = await p.locator('.hueco-letra').first().boundingBox();
      await trazarPor([[mb.x + mb.width / 2, mb.y + mb.height / 2], [hb.x + hb.width / 2, hb.y + hb.height / 2]], { pasos: 6 });
      await p.waitForTimeout(120);
      comprobar((await p.locator('.hueco-letra.lleno').count()) === 0, 'una letra equivocada se quedó en el hueco');
    }
    for (const letra of esperadas) {
      const ficha = p.locator(`.ficha-letra[data-letra="${letra}"]:not(.puesta)`).first();
      if (q % 2) {
        await ficha.click(); // tocar: va sola a su hueco
      } else {
        const fb = await ficha.boundingBox();
        const hb = await p.locator('.hueco-letra:not(.lleno)').first().boundingBox();
        await trazarPor([[fb.x + fb.width / 2, fb.y + fb.height / 2], [hb.x + hb.width / 2, hb.y + hb.height / 2]], { pasos: 6 });
      }
      await p.waitForTimeout(60);
    }
    await p.waitForFunction(() => document.querySelector('.fin') || document.querySelector('.hueco-letra:not(.lleno)'), null, { timeout: 15000 });
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('fábrica de sílabas: una vocal equivocada no se queda, y arrastrando o tocando la consonante se forma la sílaba', async () => {
  await abrirJuego('Sílabas', 'fabrica');
  for (let q = 0; ; q++) {
    await p.waitForSelector('.ficha-consonante, .fin', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const id = await p.$eval('.juego-fabrica', (x) => x.dataset.item);
    if (process.env.CAPTURAS && q === 1) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'fabrica-1.png') });
    const buena = id[1].toUpperCase();
    if (q === 0) {
      const mala = await p.$eval('.vocal-fab', (_, b) => [...document.querySelectorAll('.vocal-fab')].find((v) => v.dataset.vocal !== b)?.dataset.vocal, buena);
      await p.click(`.vocal-fab[data-vocal="${mala}"]`);
      await p.waitForTimeout(400);
      comprobar(!!(await p.$('.ficha-consonante')) && !(await p.$('.silaba-unida')), 'una vocal equivocada no debe unir las letras');
      await p.waitForFunction(() => !document.querySelector('.vocal-fab.pista') ? false : true, null, { timeout: 15000 });
    }
    if (q % 2) {
      await p.click(`.vocal-fab[data-vocal="${buena}"]`);
    } else {
      const fb = await p.locator('.ficha-consonante').boundingBox();
      const vb = await p.locator(`.vocal-fab[data-vocal="${buena}"]`).boundingBox();
      await trazarPor([[fb.x + fb.width / 2, fb.y + fb.height / 2], [vb.x + vb.width / 2, vb.y + vb.height / 2]], { pasos: 6 });
    }
    await p.waitForSelector('.silaba-unida', { timeout: 8000 });
    if (process.env.CAPTURAS && q === 1) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'fabrica-2.png') });
    comprobar((await p.$eval('.silaba-unida', (x) => x.textContent)) === id.toUpperCase(), 'la sílaba unida debe ser ' + id.toUpperCase());
    await p.waitForFunction(() => document.querySelector('.fin') || document.querySelector('.ficha-consonante'), null, { timeout: 20000 });
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('globos: un globo equivocado se menea, los tres pedidos revientan y se completa', async () => {
  await abrirJuego('Letras', 'globos');
  // El ambiente de la temporada (nieve, hojas…) no cae sobre un juego: solo en el mapa.
  comprobar(await p.evaluate(() => { const a = document.querySelector('#ambiente'); return !a || getComputedStyle(a).display === 'none'; }), 'el ambiente sigue cayendo sobre un juego');
  let fallado = false;
  for (;;) {
    await p.waitForFunction(() => document.querySelector('.fin') || document.querySelectorAll('.globo[data-objetivo]:not(.reventado)').length === 3,
      null, { timeout: 15000 });
    if (await p.$('.fin')) break;
    if (!fallado) {
      await p.locator('.globo:not([data-objetivo])').first().click({ force: true });
      fallado = true;
      comprobar((await p.locator('.globo[data-objetivo]:not(.reventado)').count()) === 3, 'un globo equivocado reventó algo');
    }
    for (let k = 0; k < 3; k++) await p.locator('.globo[data-objetivo]:not(.reventado)').first().click({ force: true });
    await p.waitForFunction(() => document.querySelector('.fin') || document.querySelectorAll('.globo[data-objetivo]:not(.reventado)').length === 3,
      null, { timeout: 15000 });
    if (await p.$('.fin')) break;
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('memoria de Números y de Formas y colores: nada de parejas de imágenes sueltas', async () => {
  for (const nombre of ['Números del 1 al 20', 'Formas y colores']) {
    await p.click(`[aria-label="${nombre}"]`);
    await p.click('[aria-label="memoria"]');
    await p.waitForSelector('.tablero, .opcion-memoria');
    comprobar(!(await p.$('.opcion-memoria[data-modo="imagenes"]')), `${nombre}: no debe ofrecer parejas de imágenes`);
    if (await p.$('.opcion-memoria')) await p.click('.opcion-memoria >> nth=0');
    await p.waitForSelector('.tablero');
    await p.click('[aria-label="Inicio"]');
  }
});

await paso('niveles: cada juego tiene el suyo (el que se le da bien sube, el otro se repite) y se puede volver a un nivel más fácil', async () => {
  // Estado conocido para la asignatura: nivel 2 abierto (de ahí parten sus juegos, sin victorias propias).
  await p.evaluate(async () => {
    const bd = await import('./core/db.js');
    const antes = (await bd.leer('estado', 'dificultad')) || {};
    const limpio = Object.fromEntries(Object.entries(antes).filter(([k]) => !k.startsWith('nociones-espaciales/')));
    limpio['nociones-espaciales'] = { elegido: 2, desbloqueado: 2, ganadas: { 1: 2, 2: 1 } };
    await bd.escribir('estado', limpio, 'dificultad');
  });
  await p.click('[aria-label="Nociones espaciales"]');
  await p.waitForSelector('.nivel-juego');
  const n = (await p.$$('.nivel-juego')).length;
  comprobar(n >= 2 && n === (await p.$$('.juego-nivel > .baldosa')).length, `cada juego debería tener su insignia de nivel (${n})`);
  comprobar((await p.$$eval('.nivel-juego', (bs) => bs.every((b) => b.dataset.nivel === '2' && b.dataset.abierto === '2'))), 'los juegos parten del nivel que ya tenía la asignatura');
  const alto = await p.$eval('.nivel-juego', (b) => b.getBoundingClientRect().height);
  comprobar(alto >= 64, `la insignia de nivel es un botón de al menos 64 px (${alto})`);
  await p.click('.nivel-juego >> nth=0'); // con el nivel 2 abierto, pasa al 1 (más fácil)
  await p.waitForSelector('.nivel-juego[data-nivel="1"]');
  comprobar((await p.$$('.nivel-juego[data-nivel="2"]')).length === n - 1, 'cambiar el nivel de un juego no cambia el de los demás');
  await p.click('.nivel-juego >> nth=0');
  await p.waitForFunction(() => !document.querySelector('.nivel-juego[data-nivel="1"]')); // vuelve a estar todo en el nivel 2
  // Ganar 2 sesiones (en el nivel más alto abierto) de un juego abre el siguiente nivel de ESE juego; el otro se queda como estaba.
  const r = await p.evaluate(async () => {
    const d = await import('./core/dificultad.js');
    const buenos = Array.from({ length: 5 }, () => ({ acierto: true }));
    const [a, b] = [...document.querySelectorAll('.juego-nivel > .baldosa')].map((x) => x.getAttribute('aria-label'));
    await d.registrarSesion('nociones-espaciales', buenos, { juego: a });
    const gana = await d.registrarSesion('nociones-espaciales', buenos, { juego: a });
    await d.registrarSesion('nociones-espaciales', [{ acierto: false }, { acierto: false }, { acierto: false }, { acierto: true }], { juego: b });
    return {
      sube: gana.sube, a: await d.dificultadDe('nociones-espaciales', a), b: await d.dificultadDe('nociones-espaciales', b),
      todo: await d.dificultadDe('nociones-espaciales'),
    };
  });
  comprobar(r.sube && r.a.desbloqueado === 3 && r.a.elegido === 3, `ganar debería abrir el nivel 3 de ese juego y pasar a él: ${JSON.stringify(r.a)}`);
  comprobar(r.b.desbloqueado === 2 && r.b.elegido === 2, `el juego que le cuesta se repite en su nivel: ${JSON.stringify(r.b)}`);
  comprobar(r.todo.desbloqueado === 3, 'la asignatura se resume con su mejor juego');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('mapa de aventura: lugares con nubes que se abren al tocarlas, camino, sugerencia y estrellas', async () => {
  await p.waitForSelector('.mapa');
  const info = await p.evaluate(() => ({
    lugares: document.querySelectorAll('.mapa .lugar').length,
    camino: document.querySelector('.camino-tierra')?.getAttribute('d')?.length || 0,
    sugeridas: document.querySelectorAll('.mapa .lugar.sugerida').length && document.querySelectorAll('.mapa .yo-mapa').length,
    fuera: [...document.querySelectorAll('.mapa .lugar')].filter((b) => {
      const r = b.getBoundingClientRect();
      return r.left < -2 || r.top < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2;
    }).length,
  }));
  comprobar(info.lugares === asignaturas.length + 3, `lugares en el mapa: ${info.lugares}`);
  comprobar(info.camino > 20 && info.sugeridas === 1 && info.fuera === 0, `mapa: ${JSON.stringify(info)}`);
  // Un lugar con nube (sin visitar) se abre igual al primer toque: nada está bloqueado.
  const nublado = await p.$('.lugar.nublado');
  if (nublado) {
    await nublado.click();
    await p.waitForSelector(`${RAIZ_JUEGO}, .elegir-juego`);
    await p.click('[aria-label="Inicio"]');
    await p.waitForSelector('.mapa');
  }
});

/** Toca una parte de una lámina (aunque otra parte la tape en el centro, como la puerta al muro). */
const tocarParte = (id) => p.$eval(`path[data-parte="${id}"]`, (n) => n.dispatchEvent(new MouseEvent('click', { bubbles: true })));

await paso('colorear: el color equivocado no pinta la parte pedida, el bueno sí, y se completa', async () => {
  await abrirJuego('Formas y colores', 'colorear');
  await p.waitForSelector('.nivel-sesion:not([hidden])'); // arriba: el nivel del juego y la barra para pasar al siguiente
  comprobar(!!(await p.$('.nivel-sesion b')) && (await p.$$('.nivel-sesion .barra-nivel i')).length === 2, 'la sesión muestra el nivel y su barra de progreso');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .juego-colorear .parte.objetivo', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const { parte, color } = await p.$eval('.juego-colorear', (n) => ({ parte: n.dataset.pedida, color: n.dataset.color }));
    if (!fallado) {
      fallado = true;
      await p.click(`.juego-colorear .paleta .color-paleta:not([data-color="${color}"]) >> nth=0`);
      await tocarParte(parte);
      comprobar((await p.getAttribute(`[data-parte="${parte}"]`, 'fill')) === '#ffffff', 'un color equivocado pintó la parte pedida');
    }
    await p.click(`.juego-colorear .paleta [data-color="${color}"]`);
    await tocarParte(parte);
    await p.waitForFunction(([pa, c]) => document.querySelector('.fin')
      || document.querySelector('.juego-colorear')?.dataset.pedida !== pa || document.querySelector('.juego-colorear')?.dataset.color !== c,
    [parte, color], { timeout: 15000 });
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('construir torre: con un bloque de más se avisa, se quita el de arriba y con la altura justa se completa', async () => {
  await abrirJuego('Números del 1 al 20', 'construir');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .juego-construir .listo-torre', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const n = Number(await p.getAttribute('.juego-construir', 'data-objetivo'));
    const frase = await p.getAttribute('.juego-construir', 'data-frase');
    if (!fallado && n < 10) { // (la torre llega como mucho a 10: con 10 no cabe uno de más)
      fallado = true;
      // Uno de más (el primero, arrastrándolo, para probar el arrastre): se avisa y se quita tocando el de arriba.
      // Antes, a que la pieza termine de entrar: si aún no se ve, el arrastre no coge nada.
      await p.waitForFunction(() => document.querySelector('.bandeja-bloques .pieza-bloque')?.getAnimations().every((x) => x.playState === 'finished'));
      const pieza = await (await p.$('.bandeja-bloques .pieza-bloque')).boundingBox();
      const col = await (await p.$('.columna-obra')).boundingBox();
      await trazarPor([[pieza.x + pieza.width / 2, pieza.y + pieza.height / 2], [col.x + col.width / 2, col.y + col.height / 2]]);
      const puestos = await p.getAttribute('.juego-construir', 'data-altura');
      comprobar(puestos === '1', `el bloque arrastrado debe quedarse en la torre (altura ${puestos}; pieza ${JSON.stringify(pieza)}; columna ${JSON.stringify(col)})`);
      for (let k = 1; k <= n; k++) await p.click('.bandeja-bloques .pieza-bloque >> nth=1');
      await p.click('.listo-torre');
      await p.waitForTimeout(300);
      comprobar(!(await p.$('.fin')) && (await p.getAttribute('.juego-construir', 'data-frase')) === frase, 'con un bloque de más se dio por buena');
      await p.click('.columna-obra .bloque:last-child');
    } else {
      for (let k = 0; k < n; k++) await p.click('.bandeja-bloques .pieza-bloque >> nth=0');
    }
    comprobar(Number(await p.getAttribute('.juego-construir', 'data-altura')) === n, 'la torre no tiene la altura pedida');
    await p.click('.listo-torre');
    await p.waitForFunction(() => document.querySelector('.fin') || document.querySelector('.juego-construir')?.dataset.altura === '0',
      null, { timeout: 15000 });
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('construir copiando: un color equivocado no se queda y se copia la torre modelo', async () => {
  await abrirJuego('Formas y colores', 'construir');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .torre-modelo', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const modelo = (await p.getAttribute('.juego-construir', 'data-modelo')).split(',');
    for (let k = 0; k < modelo.length; k++) {
      if (!fallado) {
        fallado = true;
        await p.click(`.bandeja-bloques .pieza-bloque:not([data-color="${modelo[0]}"]) >> nth=0`);
        comprobar((await p.$$('.columna-obra .bloque')).length === 0, 'un bloque de otro color se quedó en la torre');
      }
      await p.click(`.bandeja-bloques .pieza-bloque[data-color="${modelo[k]}"]`);
    }
    await p.waitForFunction((m) => document.querySelector('.fin') || document.querySelector('.juego-construir')?.dataset.modelo !== m,
      modelo.join(), { timeout: 15000 });
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('Letras y números con otro estilo: se suben por el nombre del archivo y se ven en vez de la letra', async () => {
  await p.waitForSelector('.mapa');
  await entrarFamilia('imagenes');
  await p.click('text=Abrir mis imágenes');
  await p.waitForSelector('#seccion-letras'); // la pantalla se descarga al abrirla
  comprobar(!!(await p.$('#seccion-letras .usos')), 'el apartado de letras debe decir para qué se usa');
  const png = await readFile(path.join(RAIZ, 'icons', 'icono-512.png'));
  const [varias] = await Promise.all([p.waitForEvent('filechooser'), p.click('.anadir-letras')]);
  await varias.setFiles([
    { name: 'A.png', mimeType: 'image/png', buffer: png },
    { name: '7.png', mimeType: 'image/png', buffer: png },
    { name: 'foto.png', mimeType: 'image/png', buffer: png },
  ]);
  await p.waitForSelector('.informe-fotos:not(:empty)');
  const informe = await p.textContent('.informe-fotos');
  comprobar(/\(2\): A 7/.test(informe) && /foto\.png/.test(informe), `informe de letras: ${informe}`);
  const r = await p.evaluate(async () => {
    const { crearVisual } = await import('./ui/visual.js');
    const n = (v) => crearVisual({ tipo: 'texto', valor: v }).querySelectorAll('img').length;
    return { a: n('A'), b: n('B'), siete: n('7'), setenta: n('77'), minuscula: n('a'), largo: n('ABC') };
  });
  comprobar(r.a === 1 && r.siete === 1 && r.setenta === 2, `con estilo propio deben verse imágenes: ${JSON.stringify(r)}`);
  comprobar(r.b === 0 && r.minuscula === 0 && r.largo === 0, `sin imagen (o minúscula o palabra) se ve el texto: ${JSON.stringify(r)}`);
  // Quitarlas para no alterar los pasos siguientes.
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    await im.borrarImagen('letra/A');
    await im.borrarImagen('letra/7');
  });
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('Mi personaje: sus poses se suben por el nombre del archivo y ella sale en el mapa y en Mi avatar', async () => {
  await p.waitForSelector('.mapa');
  comprobar(!(await p.$('.avatar-boton image')) && !!(await p.$('.avatar-boton .reserva-yo')), 'sin su ilustración, el botón de Mi avatar usa el dibujo de reserva');
  await entrarFamilia('imagenes');
  await p.click('text=Abrir mis imágenes');
  await p.waitForSelector('#seccion-yo');
  comprobar(!!(await p.$('#seccion-yo .usos')), 'Mi personaje debe decir para qué se usa');
  const png = await readFile(path.join(RAIZ, 'icons', 'icono-512.png'));
  const [varias] = await Promise.all([p.waitForEvent('filechooser'), p.click('.anadir-poses')]);
  await varias.setFiles([
    { name: 'pie.png', mimeType: 'image/png', buffer: png },
    { name: 'Tobogan.png', mimeType: 'image/png', buffer: png },
    { name: 'mochila.png', mimeType: 'image/png', buffer: png },
    { name: 'foto.png', mimeType: 'image/png', buffer: png },
  ]);
  await p.waitForSelector('#seccion-yo .informe-yo:not(:empty)');
  const informe = await p.textContent('#seccion-yo .informe-yo');
  comprobar(/\(3\): pie, tobogan, mochila/.test(informe) && /foto\.png/.test(informe), `informe de poses: ${informe}`);
  comprobar((await p.$$('#seccion-yo .hueco.con-imagen')).length === 3, 'deben verse 3 poses subidas');
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  comprobar(!!(await p.$('.avatar-boton image')), 'con su ilustración, el botón de Mi avatar la muestra');
  comprobar(!!(await p.$('.yo-mapa image')), 'con su ilustración, ella sale entera en el mapa');
  await abrirTienda();
  await p.waitForSelector('.avatar-grande image');
  const pie = await p.evaluate(async () => {
    const { dibujarAvatar } = await import('./ui/yo.js');
    const base = { look: 'look-base', mascota: 'masc-ninguna', compania: 'compa-ninguno' };
    return { mochila: dibujarAvatar(base, { pose: 'mochila' }).includes('<image'), duerme: dibujarAvatar(base, { pose: 'duerme' }).includes('<image') };
  });
  comprobar(pie.mochila && pie.duerme, `con «mochila» sale su ilustración y sin «duerme» usa su pose de pie: ${JSON.stringify(pie)}`);
  // Quitarlas para no alterar los pasos siguientes.
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    for (const pose of ['pie', 'tobogan', 'mochila']) await im.borrarImagen(`yo/${pose}`);
  });
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  comprobar(!(await p.$('.avatar-boton image')) && !!(await p.$('.avatar-boton .reserva-yo')), 'al quitarla, vuelve el dibujo de reserva');
});

await paso('álbum: hay pegatinas conseguidas al terminar sesiones', async () => {
  await p.click('[aria-label="Mi álbum"]');
  await p.waitForSelector('.album');
  let total = 0;
  let ampliada = false;
  for (const pag of await p.$$eval('.pestana[data-pagina]', (bs) => bs.map((b) => b.dataset.pagina))) {
    await p.click(`.pestana[data-pagina="${pag}"]`);
    total += (await p.$$('.pegatina[data-pegatina]')).length;
    const primera = await p.$('.pegatina[data-pegatina]');
    if (primera && !ampliada) { // tocar una pegatina conseguida la ve en grande; tocar otra vez la cierra
      ampliada = true;
      await primera.click();
      await p.waitForSelector('.ampliado-album');
      await p.click('.ampliado-album', { position: { x: 5, y: 5 } });
      await p.waitForSelector('.ampliado-album', { state: 'detached' });
    }
  }
  comprobar(ampliada, 'no se pudo ver una pegatina en grande');
  comprobar(total >= 2, `pegatinas en el álbum: ${total}`);
  await p.click('[aria-label="Inicio"]');
});

await paso('taller: pintar con el lápiz y guardar, colorear una lámina y construir libre', async () => {
  await p.click('[aria-label="Taller de pintar y construir"]');
  await p.click('[aria-label="Pintar"]');
  const c = await (await p.waitForSelector('.lienzo-pintar')).boundingBox();
  await trazarPor([[c.x + 60, c.y + 60], [c.x + c.width / 2, c.y + c.height / 2], [c.x + c.width - 60, c.y + 80]]);
  const pintado = await p.$eval('.lienzo-pintar', (cv) => {
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4 * 97) if (d[i] < 250 || d[i + 1] < 250) n++;
    return n;
  });
  comprobar(pintado > 50, `el trazo no se pintó (${pintado})`);
  await p.click('[aria-label="Deshacer"]');
  // Acercar, alejar y mover (también al pintar libre); el trazo sigue pintando donde se toca.
  await p.click('[aria-label="Acercar"]');
  await p.waitForSelector('.visor-pintar.con-zoom');
  const zc = await (await p.$('.lienzo-pintar')).boundingBox();
  comprobar(zc.width > c.width * 1.5, `acercar debería ampliar el lienzo (${Math.round(c.width)} → ${Math.round(zc.width)})`);
  await p.click('[aria-label="Mover el dibujo"]');
  await trazarPor([[c.x + 200, c.y + 200], [c.x + 300, c.y + 260]]);
  await p.click('[aria-label="Mover el dibujo"]');
  await trazarPor([[c.x + 100, c.y + 100], [c.x + 400, c.y + 160]]);
  await p.click('[aria-label="Alejar"]');
  await p.waitForSelector('.visor-pintar:not(.con-zoom)');
  await p.click('[aria-label="Deshacer"]');
  await trazarPor([[c.x + 80, c.y + c.height - 80], [c.x + c.width - 80, c.y + c.height - 120]]);
  await p.click('[aria-label="Guardar en mi álbum"]');
  await p.waitForTimeout(400);
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Colorear"]');
  await p.click('[data-lamina="corona"]');
  await p.click('[aria-label="dorado"]');
  // Con el lápiz (S Pen o dedo) se pinta dentro de la zona donde empieza el trazo; con el bote, un toque rellena la zona.
  const corona = await (await p.waitForSelector('[data-parte="corona"]')).boundingBox();
  await trazarPor([[corona.x + corona.width * 0.3, corona.y + corona.height * 0.7], [corona.x + corona.width * 0.7, corona.y + corona.height * 0.7]]);
  comprobar((await p.$$('.capa-lapiz g[clip-path] polyline')).length === 1, 'el lápiz no dibujó el trazo');
  await p.click('[aria-label="Deshacer"]');
  comprobar((await p.$$('.capa-lapiz g polyline')).length === 0, 'deshacer no quitó el trazo');
  // Un trazo que cruza de una zona a otra sigue pintando (antes solo pintaba en la zona donde empezaba).
  const lam = await (await p.$('.lamina')).boundingBox();
  await trazarPor([[corona.x + corona.width * 0.5, corona.y + corona.height * 0.7], [lam.x + 12, lam.y + 12]]);
  comprobar((await p.$$('.capa-lapiz .trazo-lapiz polyline')).length >= 2, 'un trazo que cruza zonas debería pintar en cada una');
  comprobar((await p.$$('.capa-lapiz .trazo-lapiz')).length === 1, 'el trazo es uno solo');
  await p.click('[aria-label="Deshacer"]');
  comprobar((await p.$$('.capa-lapiz .trazo-lapiz')).length === 0, 'deshacer quita el trazo entero');
  // Zoom en las láminas.
  await p.click('[aria-label="Acercar"]');
  await p.waitForSelector('.visor-lamina.con-zoom');
  comprobar((await (await p.$('.lamina')).boundingBox()).width > lam.width * 1.5, 'acercar debería ampliar la lámina');
  await p.click('[aria-label="Alejar"]');
  await p.waitForSelector('.visor-lamina:not(.con-zoom)');
  await trazarPor([[corona.x + corona.width * 0.3, corona.y + corona.height * 0.7], [corona.x + corona.width * 0.7, corona.y + corona.height * 0.7]]);
  await p.click('[aria-label="Bote de pintura"]');
  await tocarParte('corona');
  comprobar((await p.getAttribute('[data-parte="corona"]', 'fill')) !== '#ffffff', 'la lámina no se pintó con el bote');
  await p.click('[aria-label="Guardar en mi álbum"]');
  await p.waitForTimeout(400);
  await p.click('[aria-label="Volver"]');
  // Lámina dibujada por la familia (zonas sacadas de la imagen + líneas en una imagen encima): se pinta con el bote y se guarda.
  await p.click('[data-lamina="dib-gato"]');
  await p.waitForSelector('.lamina.con-imagen image.linea-img');
  comprobar((await p.$$('.lamina .parte')).length >= 8, 'la lámina del gato debería tener varias zonas');
  await p.click('[aria-label="Bote de pintura"]');
  await p.click('[aria-label="rosa"]');
  await p.click('.lamina .parte:not(.fondo) >> nth=1', { position: { x: 5, y: 5 }, force: true }).catch(() => {});
  await p.evaluate(() => document.querySelector('.lamina .parte:not(.fondo)').dispatchEvent(new MouseEvent('click', { bubbles: true })));
  comprobar((await p.$$eval('.lamina .parte:not(.fondo)', (n) => n.filter((x) => x.getAttribute('fill') !== '#ffffff').length)) >= 1, 'el bote no pintó una zona del gato');
  await p.click('[aria-label="Guardar en mi álbum"]');
  await p.waitForTimeout(600);
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Construir"]');
  for (let k = 0; k < 4; k++) await p.click('.bandeja-bloques .pieza-bloque >> nth=0');
  comprobar((await p.$$('.obra .bloque')).length === 4, 'construir libre: no se apilaron los bloques');
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Mis cuadros"]');
  await p.waitForSelector('.cuadro img');
  comprobar((await p.$$('.cuadro')).length === 3, 'en «Mis cuadros» debería haber 3 cuadros');
  await p.click('[aria-label="Inicio"]');
});

await paso('taller: el dibujo a medias sigue al volver, un cuadro que no cabe no se celebra y, sin tiempo, no se empieza otro', async () => {
  const pintados = () => p.$eval('.lienzo-pintar', (cv) => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4 * 97) if (d[i] < 250 || d[i + 1] < 250) n++; return n; });
  await p.click('[aria-label="Taller de pintar y construir"]');
  await p.click('[aria-label="Pintar"]');
  const c = await (await p.waitForSelector('.lienzo-pintar')).boundingBox();
  await trazarPor([[c.x + 80, c.y + 80], [c.x + c.width / 2, c.y + c.height / 2], [c.x + c.width - 80, c.y + 100]]);
  const antes = await pintados();
  // Lo que se va dibujando tramo a tramo es lo mismo que se vería al rehacer la hoja entera.
  const distintos = await p.evaluate(async () => {
    const { dibujarTrazos, ANCHO, ALTO } = await import('./ui/pintar.js');
    await new Promise((r) => setTimeout(r, 1200));
    const b = await (await import('./core/db.js')).leer('estado', 'borradorPintar');
    const otro = Object.assign(document.createElement('canvas'), { width: ANCHO, height: ALTO });
    dibujarTrazos(otro.getContext('2d'), b.trazos);
    const x = otro.getContext('2d').getImageData(0, 0, ANCHO, ALTO).data;
    const y = document.querySelector('.lienzo-pintar').getContext('2d').getImageData(0, 0, ANCHO, ALTO).data;
    let n = 0;
    for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i + 1] - y[i + 1]) > 60) n++;
    return n;
  });
  comprobar(distintos < 60, `el trazo dibujado por tramos no coincide con el completo (${distintos} puntos)`);
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Pintar"]');
  await p.waitForSelector('.lienzo-pintar');
  comprobar(antes > 50 && Math.abs((await pintados()) - antes) < antes * 0.1, 'el dibujo a medias debería seguir ahí al volver');
  // Sin espacio: no se celebra, se avisa a los mayores y el dibujo no se pierde.
  await p.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    window.arreglarPut = () => { IDBObjectStore.prototype.put = put; };
    IDBObjectStore.prototype.put = function (...a) { if (this.name === 'imagenes') throw new DOMException('sin espacio', 'QuotaExceededError'); return put.apply(this, a); };
  });
  const nErrores = errores.length;
  await p.click('[aria-label="Guardar en mi álbum"]');
  await p.waitForSelector('.aviso-guardado');
  errores.splice(nErrores); // el aviso también va a la consola: es lo esperado
  await p.evaluate(() => window.arreglarPut());
  await p.click('[aria-label="Cerrar aviso"]');
  await p.click('[aria-label="Guardar en mi álbum"]');
  await p.waitForFunction(async () => (await (await import('./core/db.js')).leer('estado', 'borradorPintar')).trazos.length === 0);
  // Se acaba el tiempo mientras pinta: puede terminar; al salir del dibujo se va a dormir.
  await p.evaluate(async () => { await (await import('./core/ajustes.js')).guardarAjustes({ minutosDiarios: 10 }); await (await import('./core/tiempo.js')).darMasTiempo(-100000); });
  comprobar(!!(await p.$('.lienzo-pintar')), 'el tiempo no corta el dibujo');
  await p.click('[aria-label="Volver"]');
  await p.waitForSelector('.dormir');
  await p.evaluate(async () => { await (await import('./core/tiempo.js')).darMasTiempo(100000); });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.mapa');
});

await paso('serie: una pieza equivocada no se queda en el hueco, la buena sí, y se completa', async () => {
  await abrirJuego('Lógica', 'serie');
  comprobar((await p.evaluate(() => document.body.dataset.fondo)) === 'logica', 'la asignatura debería tener su fondo temático');
  comprobar((await p.evaluate(() => getComputedStyle(document.body).backgroundImage)).includes('data:image/svg'), 'el fondo no se aplicó');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .hueco-serie:not(.lleno)', { timeout: 15000 });
    if (await p.$('.fin')) break;
    while (await p.$('.hueco-serie:not(.lleno)')) {
      const esperado = await p.$eval('.hueco-serie:not(.lleno)', (h) => h.dataset.esperado);
      if (!fallado) {
        fallado = true;
        const mala = await p.$(`.ficha-serie:not([data-elemento="${esperado}"])`);
        if (mala) {
          await mala.click();
          comprobar(!(await p.$('.hueco-serie.lleno')), 'una pieza equivocada se quedó en el hueco');
          await mala.click(); // segundo fallo: se enseña el patrón (cada vuelta se ilumina y el hueco muestra lo que toca)
          await p.waitForSelector('.hueco-serie .fantasma', { timeout: 10000 });
          await p.waitForTimeout(150);
          comprobar((await p.$$('.celda-serie.resalta')).length === 0, 'la explicación no limpió el resaltado');
        }
      }
      await p.click(`.ficha-serie[data-elemento="${esperado}"]`);
      await p.waitForTimeout(60);
    }
    await p.waitForFunction(() => document.querySelector('.fin') || document.querySelector('.hueco-serie:not(.lleno)'), null, { timeout: 15000 });
  }
  await p.waitForSelector('.estrella-fin');
  comprobar((await p.$$('.progreso-fin .nivel-fin')).length === 1, 'el final no muestra el nivel de la asignatura');
  comprobar((await p.$$('[aria-label^="Siguiente juego"]')).length === 1, 'el final no ofrece el siguiente juego de la asignatura');
  await p.click('[aria-label="Inicio"]');
});

await paso('sombras: un dibujo en otra sombra vuelve a la mesa y todos acaban en la suya', async () => {
  await abrirJuego('Lógica', 'sombras');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    if (!(await p.$('.juego-sombras .pieza:not(.colocada)'))) {
      await p.waitForTimeout(100);
      continue;
    }
    const pieza = p.locator('.juego-sombras .pieza:not(.colocada)').first();
    const dueno = await pieza.getAttribute('data-dueno');
    const sombrasLibres = await p.$$eval('.sombra:not(.completa)', (c) => c.map((x) => x.dataset.sombra));
    const antes = await p.locator('.juego-sombras .pieza:not(.colocada)').count();
    const destino = fallado ? dueno : sombrasLibres.find((c) => c !== dueno);
    const b = await pieza.boundingBox();
    const sombra = await p.locator(`.sombra[data-sombra="${destino}"]`).boundingBox();
    await trazarPor([[b.x + b.width / 2, b.y + b.height / 2], [sombra.x + sombra.width / 2, sombra.y + sombra.height / 2]], { pasos: 8 });
    await p.waitForTimeout(120);
    if (!fallado) {
      comprobar((await p.locator('.juego-sombras .pieza:not(.colocada)').count()) === antes, 'un dibujo se quedó en una sombra equivocada');
      fallado = true;
      // Segundo fallo con el mismo dibujo: se explica y su sombra late.
      await trazarPor([[b.x + b.width / 2, b.y + b.height / 2], [sombra.x + sombra.width / 2, sombra.y + sombra.height / 2]], { pasos: 8 });
      await p.waitForSelector(`.sombra[data-sombra="${dueno}"].pista`, { timeout: 5000 });
      await p.waitForTimeout(400);
    }
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('ruta: sin flechas no pasa nada, a medias vuelve al inicio sin borrar la fila, y con el camino llega', async () => {
  await abrirJuego('Lógica', 'ruta');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .juego-ruta', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const { sol, mapa } = await p.$eval('.juego-ruta', (n) => ({ sol: n.dataset.solucion, mapa: n.dataset.mapa }));
    if (!fallado) {
      fallado = true;
      await p.click('.ir-ruta'); // sin flechas: no hace nada
      comprobar((await p.$$('.paso-ruta.con-flecha')).length === 0, 'la fila debería estar vacía');
      await p.click(`.flecha-ruta[data-dir="${sol[0]}"]`);
      await p.click('.ir-ruta');
      await p.waitForSelector('.juego-ruta:not(.corriendo)', { timeout: 10000 });
      comprobar((await p.$$('.paso-ruta.con-flecha')).length === 1, 'tras no llegar, la fila debería quedarse como estaba');
      comprobar(!(await p.$('.fin')), 'con un solo paso no debería terminar');
      await p.click('.ir-ruta'); // segundo fallo: se enseña la solución y se vacía la fila
      await p.waitForSelector('.tablero-ruta.con-guia', { timeout: 20000 });
      await p.waitForSelector('.juego-ruta:not(.corriendo)', { timeout: 10000 });
      comprobar((await p.$$('.paso-ruta.con-flecha')).length === 0, 'tras la demostración la fila debería estar vacía');
      for (const letra of sol) await p.click(`.flecha-ruta[data-dir="${letra}"]`);
    } else {
      for (const letra of sol) await p.click(`.flecha-ruta[data-dir="${letra}"]`);
    }
    await p.click('.ir-ruta');
    await p.waitForFunction((m) => document.querySelector('.fin') || document.querySelector('.juego-ruta')?.dataset.mapa !== m, mapa, { timeout: 20000 });
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

/** Espera a que cambie la ronda (el nodo viejo desaparece) o acabe la sesión. */
const siguienteRonda = (h) => p.waitForFunction((n) => document.querySelector('.fin') || !n.isConnected, h, { timeout: 25000 });

await paso('calcular: dos fallos enseñan la solución contando, y luego se acierta (sumar, restar y comparar)', async () => {
  await abrirJuego('Sumas y restas', 'calcular');
  comprobar((await p.evaluate(() => document.body.dataset.fondo)) === 'calculo', 'sin fondo temático de cálculo');
  let fallado = false;
  const vistos = new Set();
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .juego-calcular', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const h = await p.$('.juego-calcular');
    const { op, correcta } = await h.evaluate((n) => ({ op: n.dataset.operacion, correcta: n.dataset.correcta }));
    vistos.add(op);
    if (op === '-') { // restar: un solo montón y lo que «se comen» desaparece antes de pedir la respuesta
      comprobar((await h.$$('.grupo-calc')).length === 1, 'restar: debe verse un solo montón (dos confundían con sumar)');
    }
    await p.waitForSelector('.juego-calcular:not(.explicando)', { timeout: 20000 });
    const mala = async () => (op === '='
      ? p.click(`.grupo-calc[data-monton="${correcta === 'a' ? 'b' : 'a'}"]`)
      : p.click(`.numero-calc:not([data-valor="${correcta}"]) >> nth=0`));
    if (!fallado) {
      fallado = true;
      await mala();
      await mala(); // segundo fallo: se juntan/quitan/cuentan los dibujos en voz alta
      await p.waitForSelector('.juego-calcular:not(.explicando)', { timeout: 20000 });
      comprobar(!(await p.$('.fin')), 'tras explicar, aún falta que ella responda');
    }
    await (op === '=' ? p.click(`.grupo-calc[data-monton="${correcta}"]`) : p.click(`.numero-calc[data-valor="${correcta}"]`));
    await siguienteRonda(h);
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

/** Cuenta tocando todos los dibujos que esperan (minilecciones «Aprende»). */
async function contarTocando() {
  await p.waitForSelector('.objeto-aprende.por-contar', { timeout: 20000 });
  for (const o of await p.$$('.objeto-aprende.por-contar')) await o.click();
}
/** En una lección: espera la flecha ➡️ y la toca. */
async function seguirLeccion() {
  await p.click('.accion-aprende [aria-label="Seguir"]', { timeout: 20000 });
}

await paso('aprende: lección de contar (mira y ahora tú), queda vista y ▶️ lleva a practicar', async () => {
  await p.click('[aria-label="Números del 1 al 20"]');
  await p.waitForSelector('.elegir-juego .baldosa.aprende');
  const nuevas = Number(await p.getAttribute('.baldosa.aprende', 'data-aprende'));
  comprobar(nuevas >= 3 && await p.$('.baldosa.aprende.nueva'), `la baldosa Aprende debería latir con 3 lecciones nuevas (${nuevas})`);
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="del-1-al-5"]');
  // 👀 Mira: la app pone las fresas de una en una hasta 5 y dice cada número.
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 20000 });
  comprobar((await p.$$('.marco-aprende .objeto-aprende')).length === 5, 'deberían verse 5 dibujos');
  comprobar((await p.textContent('.numero-aprende')) === '5', 'el número debería ser 5');
  comprobar(!(await p.evaluate(() => document.documentElement.dataset.musica)), 'mientras aprende no suena música');
  await seguirLeccion();
  // ✋ Ahora tú: cuenta 3 y después 5, tocando cada dibujo (toque el que toque, se cuenta en orden).
  for (const n of [3, 5]) {
    await p.waitForSelector('.leccion[data-modo="tu"] .objeto-aprende.por-contar');
    comprobar((await p.$$('.objeto-aprende.por-contar')).length === n, `debería haber ${n} por contar`);
    const [ultimo, ...resto] = (await p.$$('.objeto-aprende.por-contar')).reverse();
    for (const o of resto) await o.click();
    comprobar(!(await p.$('.accion-aprende [aria-label="Seguir"], .fin-leccion')), 'sin contarlos todos no se sigue');
    await ultimo.click();
    await p.waitForFunction((k) => document.querySelector('.numero-aprende')?.textContent === String(k), n);
    if (n === 3) await seguirLeccion();
  }
  await p.waitForSelector('.fin-leccion', { timeout: 20000 });
  const vistas = await p.evaluate(async () => (await import('./core/lecciones.js')).leccionesVistas());
  comprobar(vistas['numeros/del-1-al-5'] === 1, 'la lección debería quedar vista');
  await p.click('.fin-leccion [aria-label="Volver"]');
  await p.waitForSelector('.elegir-leccion');
  comprobar(await p.$('[data-leccion="del-1-al-5"]:not(.nueva)') && await p.$('[data-leccion="del-6-al-10"].nueva'), 'la vista deja de latir; las otras siguen nuevas');
  await p.click('[data-leccion="del-1-al-5"]');
  await p.click('.barra [aria-label="Volver"]'); // salir a mitad: vuelve a la lista sin romper nada
  await p.click('.barra [aria-label="Volver"]');
  await p.waitForSelector('.elegir-juego');
  comprobar(Number(await p.getAttribute('.baldosa.aprende', 'data-aprende')) === nuevas - 1, 'una lección nueva menos');
  // ▶️ Practicar: al final de la lección lleva al juego con el que se practica (contar).
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="del-11-al-20"]');
  await seguirLeccion();
  for (const k of [0, 1]) { await contarTocando(); if (!k) await seguirLeccion(); }
  await p.waitForSelector('.fin-leccion', { timeout: 20000 });
  await p.click('[aria-label="Practicar"]');
  await p.waitForSelector('.juego-contar', { timeout: 15000 });
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
});

await paso('aprende: sumar es juntar (➕), restar es quitar (conejito) y en parejas se ve dónde hay más', async () => {
  await p.click('[aria-label="Sumas y restas"]');
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="sumar-es-juntar"]');
  await p.waitForSelector('.igualdad-aprende', { timeout: 30000 });
  comprobar((await p.textContent('.igualdad-aprende')).replace(/\s/g, '') === '2+1=3', 'la igualdad de la suma debería ser 2+1=3');
  await seguirLeccion();
  await p.waitForSelector('[data-juntar]');
  comprobar((await p.$$('.plato-aprende')).length === 2, 'antes de juntar hay dos platos');
  await p.click('[data-juntar]');
  await contarTocando();
  await p.waitForSelector('.igualdad-aprende');
  comprobar((await p.$$('.plato-aprende')).length === 1, 'al juntar queda un plato');
  await p.click('.barra [aria-label="Volver"]');
  await p.click('[data-leccion="restar-es-quitar"]');
  await seguirLeccion();
  await p.waitForSelector('.objeto-aprende.para-comer');
  for (let k = 0; k < 2; k++) await p.click('.objeto-aprende.para-comer'); // 4 − 2
  await p.evaluate(() => document.querySelector('.objeto-aprende.para-comer')?.click()); // uno de más: ya no se come
  await contarTocando();
  comprobar((await p.$$('.plato-aprende .objeto-aprende')).length === 2, 'deberían quedar 2');
  await p.waitForSelector('.igualdad-aprende');
  comprobar((await p.textContent('.igualdad-aprende')).replace(/\s/g, '') === '4−2=2', 'la igualdad de la resta debería ser 4−2=2');
  await p.click('.barra [aria-label="Volver"]');
  await p.click('[data-leccion="donde-hay-mas"]');
  await seguirLeccion();
  await p.waitForSelector('.fila-aprende.tocable');
  await p.click('[data-fila="a"]'); // 3 frente a 5: casi; Estrellita los pone en parejas
  await p.waitForSelector('.fila-aprende[data-fila="b"].mas', { timeout: 20000 });
  comprobar((await p.$$('[data-fila="b"] .sin-pareja')).length === 2, 'en la fila de 5 deberían sobrar 2');
  comprobar(!(await p.$('.accion-aprende [aria-label="Seguir"]')), 'tocar la fila con menos no hace seguir');
  await p.click('[data-fila="b"]');
  await seguirLeccion();
  await p.waitForSelector('.fila-aprende.tocable');
  await p.click('[data-fila="a"]'); // 5 frente a 4: la «a» tiene más
  await p.waitForSelector('.fin-leccion', { timeout: 20000 });
  await p.click('.fin-leccion [aria-label="Volver"]');
  await p.click('.barra [aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
});

await paso('aprende: letras (toca los que empiezan por la A), sílabas (la M se junta con cada vocal), palabras en trozos y lecciones vistas en Familia', async () => {
  // La franja «Aprende» enseña sus lecciones (✨ nuevas) encima de los juegos.
  await p.click('[aria-label="Vocales"]');
  await p.waitForSelector('.franja-aprende');
  comprobar((await p.$$('.franja-aprende .leccion-franja.nueva')).length === 5, 'la franja debería enseñar 5 lecciones nuevas (A E I O U)');
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="la-a"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 30000 });
  comprobar((await p.$$('.tarjeta-aprende.bien')).length === 3, 'deberían verse 3 dibujos que empiezan por A');
  comprobar((await p.textContent('.tarjeta-aprende .inicial')) === 'A', 'la palabra destaca su primera letra');
  await seguirLeccion();
  await p.waitForSelector('.tarjeta-aprende.por-tocar');
  comprobar((await p.$$('.tarjeta-aprende[data-empieza="si"]')).length === 2 && (await p.$$('.tarjeta-aprende[data-empieza="no"]')).length === 2, 'dos dibujos de la A y dos de otra letra');
  await p.click('.tarjeta-aprende[data-empieza="no"] >> nth=0'); // uno de otra letra: se aparta, sin fallo
  comprobar(await p.$('.tarjeta-aprende.apartado') && !(await p.$('.fin-leccion')), 'el de otra letra se aparta y la lección sigue');
  const buenas = await p.$$('.tarjeta-aprende[data-empieza="si"]');
  await buenas[0].click();
  comprobar(!(await p.$('.fin-leccion')), 'falta uno de la A');
  await buenas[1].click();
  await p.waitForSelector('.fin-leccion', { timeout: 30000 });
  await p.click('.fin-leccion [aria-label="Volver"]');
  await p.click('.barra [aria-label="Volver"]');
  await p.waitForSelector('.franja-aprende .leccion-franja:not(.nueva)');
  // Salir a mitad de «ahora tú» (mientras pide qué tocar) no deja promesas sueltas (nota «Symbol(salir)», versión 0283087d).
  await p.evaluate(() => { window.__rechazos = []; addEventListener('unhandledrejection', (e) => window.__rechazos.push(String(e.reason))); });
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="la-a"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 30000 });
  // Pulsa ⬅️ justo cuando salen las tarjetas (la voz aún está pidiendo qué tocar).
  await p.evaluate(() => new MutationObserver((_, o) => {
    if (!document.querySelector('.tarjeta-aprende.por-tocar')) return;
    o.disconnect();
    document.querySelector('.leccion .barra [aria-label="Volver"]').click();
  }).observe(document.body, { childList: true, subtree: true }));
  await seguirLeccion();
  await p.waitForSelector('.elegir-leccion');
  await p.waitForTimeout(1500);
  const rechazos = await p.evaluate(() => window.__rechazos);
  comprobar(rechazos.length === 0, `salir a mitad de la lección no debería dejar errores (${rechazos.join(', ')})`);
  await p.click('.barra [aria-label="Volver"]');
  await p.waitForSelector('.franja-aprende');
  await p.click('[aria-label="Inicio"]');
  // Sílabas: en «mira» se juntan MA y ME; en «ahora tú» ella toca cada vocal.
  await p.click('[aria-label="Sílabas"]');
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="con-m"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 30000 });
  comprobar((await p.$$('.vocal-aprende.usada')).length === 2, 'la app junta dos vocales (MA, ME)');
  await seguirLeccion();
  await p.waitForSelector('.vocal-aprende.latiendo');
  const vocales = await p.$$eval('.vocal-aprende', (v) => v.map((x) => x.dataset.vocal).join(''));
  comprobar(vocales === 'AEIOU', `deberían salir las cinco vocales (${vocales})`);
  for (const v of vocales) {
    await p.click(`.vocal-aprende[data-vocal="${v}"]`);
    await p.waitForSelector(`.vocal-aprende.usada[data-vocal="${v}"]`, { timeout: 20000 });
  }
  await p.waitForSelector('.fin-leccion', { timeout: 30000 });
  await p.click('[aria-label="Practicar"]');
  await p.waitForSelector('.pantalla.sesion', { timeout: 15000 });
  await p.click('[aria-label="Inicio"]');
  // Palabras: «to-ma-te» lo junta la app; «za-pa-to», ella toca cada trozo y después se juntan.
  await p.click('[aria-label="Primeras palabras"]');
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="palabras-largas"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 30000 });
  comprobar((await p.textContent('.trozos-aprende.junta')).replace(/\s/g, '') === 'TOMATE', 'tomate, con sus trozos juntos');
  await seguirLeccion();
  await p.waitForSelector('.trozos-aprende.tocable');
  comprobar((await p.$$('.trozo-aprende')).length === 3, 'zapato tiene tres trozos');
  for (let k = 0; k < 3; k++) await p.click('.trozos-aprende.tocable');
  await p.waitForSelector('.trozos-aprende.junta');
  await p.click('.barra [aria-label="Volver"]');
  await p.click('.barra [aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
  // Familia → Progreso: qué lecciones ha visto y cuántas veces.
  await entrarFamilia('progreso');
  const vistas = await p.textContent('[data-lecciones="vocales"]');
  comprobar(vistas.includes('1 de 5') && vistas.includes('×1'), `Familia debería decir que ha visto 1 de 5 lecciones de vocales (${vistas})`);
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
});

await paso('aprende: nociones espaciales (el animal y la caja; toca la imagen que cuadra) y baldosas en dos filas', async () => {
  await p.click('[aria-label="Nociones espaciales"]');
  await p.waitForSelector('.elegir-juego .baldosa.aprende');
  comprobar((await p.$$('.franja-aprende .leccion-franja')).length === 3, 'la franja de nociones espaciales tiene 3 lecciones');
  const juegos = (await p.$$('.juego-nivel')).length;
  comprobar(juegos <= 5 || await p.$('.baldosas.dos-filas'), `con ${juegos} juegos, las baldosas van en dos filas`);
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="encima-debajo"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 40000 });
  comprobar(await p.$('.escena-aprende .mini-escena'), 'se ve la escena grande');
  await seguirLeccion();
  for (let k = 0; k < 3; k++) {
    await p.waitForSelector('.tarjeta-aprende.por-tocar', { timeout: 40000 });
    comprobar((await p.$$('.tarjeta-aprende .mini-escena')).length === 3, 'tres escenas para elegir');
    await p.click('.tarjeta-aprende[data-empieza="no"] >> nth=0');
    comprobar(!(await p.$('.fin-leccion')), 'la imagen que no cuadra solo se aparta');
    for (const t of await p.$$('.tarjeta-aprende[data-empieza="si"]')) await t.click();
    if (k < 2) await seguirLeccion();
  }
  await p.waitForSelector('.fin-leccion', { timeout: 40000 });
  for (let k = 0; k < 8 && !(await p.isVisible('[aria-label="Taller de pintar y construir"]')); k++) {
    await p.click('[aria-label="Inicio"], [aria-label="Volver"]');
    await p.waitForTimeout(700);
  }
  await p.waitForSelector('.inicio');
});

/** Arrastra con el ratón (como un dedo) desde el centro de un elemento hasta el centro de otro. */
async function arrastrarA(origen, destino) {
  const a = await origen.boundingBox();
  const b = await destino.boundingBox();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  await p.mouse.move((a.x + b.x + (a.width + b.width) / 2) / 2, (a.y + b.y + (a.height + b.height) / 2) / 2, { steps: 6 });
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  await p.mouse.up();
}

await paso('muñeco del cuerpo: una pieza en el hueco que no es vuelve; cada pieza a su hueco completa el muñeco', async () => {
  await abrirJuego('El cuerpo por dentro', 'muneco');
  await p.waitForSelector('.juego-muneco .pieza-cuerpo-caja');
  const figura = await p.getAttribute('.juego-muneco', 'data-figura');
  comprobar(['musculos', 'huesos', 'organos'].includes(figura), `figura del muñeco: ${figura}`);
  const nombres = await p.$$eval('.pieza-cuerpo-caja', (c) => c.map((x) => x.dataset.pieza));
  const distintos = [...new Set(nombres)];
  comprobar(distintos.length >= 2, `al menos 2 piezas distintas (${distintos})`);
  await p.waitForTimeout(400); // las piezas se miden en el siguiente fotograma
  comprobar(await p.$$eval('.pieza-cuerpo-caja', (c) => c.every((x) => Math.min(x.getBoundingClientRect().width, x.getBoundingClientRect().height) >= 60)), 'las piezas se pueden coger (60 px o más)');
  // Fallo a propósito: una pieza sobre el hueco de otra.
  const otro = distintos.find((n) => n !== nombres[0]);
  await arrastrarA(p.locator('.pieza-cuerpo-caja').first(), p.locator(`.hueco-cuerpo[data-pieza="${otro}"]`).first());
  await p.waitForTimeout(600);
  comprobar((await p.$$('.hueco-cuerpo.lleno')).length === 0 && (await p.$$('.pieza-cuerpo-caja')).length === nombres.length, 'la pieza en el hueco equivocado vuelve y no se coloca');
  for (let k = 0; k < nombres.length && !(await p.$('.fin')); k++) {
    // En los niveles altos solo se puede coger la pieza que se pide (las otras están apagadas).
    const pieza = p.locator('.pieza-cuerpo-caja:not(.apagada)').first();
    const nombre = await pieza.getAttribute('data-pieza');
    await arrastrarA(pieza, p.locator(`.hueco-cuerpo[data-pieza="${nombre}"]:not(.lleno)`).first());
    await p.waitForFunction((n) => document.querySelectorAll('.hueco-cuerpo.lleno').length >= n || document.querySelector('.fin'), k + 1, { timeout: 15000 });
  }
  await p.waitForSelector('.fin', { timeout: 30000 });
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
});

await paso('cuerpo por dentro: elegir (¿dónde está?), memoria y unir con piezas del cuerpo', async () => {
  await abrirJuego('El cuerpo por dentro', 'elegir');
  await p.waitForSelector('.v-pieza svg', { timeout: 20000 });
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
  await abrirJuego('El cuerpo por dentro', 'memoria');
  await p.waitForSelector('.v-pieza svg', { timeout: 20000 });
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
  await abrirJuego('El cuerpo por dentro', 'unir');
  await p.waitForSelector('.unir-carta .v-pieza svg', { timeout: 20000 });
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
});

await paso('caritas: montar la cara (un fallo a propósito deja las buenas), y unir caras con situaciones', async () => {
  await abrirJuego('Cuerpo y emociones', 'cara');
  await p.waitForSelector('.juego-cara');
  let primera = true;
  for (let k = 0; k < 12 && !(await p.$('.fin')); k++) {
    const id = await p.getAttribute('.juego-cara', 'data-cara').catch(() => null);
    if (!id) { await p.waitForTimeout(500); continue; }
    if (primera) {
      primera = false;
      for (const slot of ['cejas', 'ojos']) await p.click(`.fila-trozos[data-slot="${slot}"] .trozo-opcion[data-bueno="si"]`);
      await p.click('.fila-trozos[data-slot="boca"] .trozo-opcion[data-bueno="no"]');
      await p.waitForTimeout(1500);
      comprobar(!(await p.$('.fila-trozos[data-slot="boca"] .elegida')), 'la boca equivocada se quita');
      comprobar(await p.$('.fila-trozos[data-slot="cejas"] .elegida'), 'las piezas buenas se quedan tras un fallo');
    }
    for (const slot of ['cejas', 'ojos', 'boca']) {
      const b = p.locator(`.fila-trozos[data-slot="${slot}"] .trozo-opcion[data-bueno="si"]`).first();
      if (!(await b.evaluate((x) => x.classList.contains('elegida')))) await b.click();
    }
    await p.waitForFunction((anterior) => document.querySelector('.fin') || document.querySelector('.juego-cara')?.dataset.cara !== anterior, id, { timeout: 15000 });
  }
  await p.waitForSelector('.fin', { timeout: 20000 });
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
  await abrirJuego('Cuerpo y emociones', 'unir');
  await p.waitForSelector('.unir-carta .cara-svg', { timeout: 20000 });
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
});

await paso('aprende: cuerpo humano (toca la pieza que piden) y emociones (monta la cara)', async () => {
  const alInicio = async () => {
    for (let k = 0; k < 8 && !(await p.isVisible('[aria-label="Taller de pintar y construir"]')); k++) {
      await p.click('[aria-label="Inicio"], [aria-label="Volver"]');
      await p.waitForTimeout(700);
    }
    await p.waitForSelector('.inicio');
  };
  await p.click('[aria-label="El cuerpo por dentro"]');
  await p.waitForSelector('.franja-aprende');
  comprobar((await p.$$('.franja-aprende .leccion-franja')).length === 6, 'la franja del cuerpo tiene 6 lecciones');
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="musculos-1"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 40000 });
  comprobar(await p.$('.cuerpo-aprende .figura-cuerpo.entera'), 'se ve la figura con sus piezas');
  await seguirLeccion();
  for (let k = 0; k < 3; k++) {
    await p.waitForSelector('.tarjeta-aprende.por-tocar', { timeout: 40000 });
    comprobar((await p.$$('.tarjeta-aprende .mini-cuerpo')).length === 3, 'tres figuritas para elegir');
    await p.click('.tarjeta-aprende[data-empieza="no"] >> nth=0');
    comprobar(!(await p.$('.fin-leccion')), 'la pieza que no es solo se aparta');
    await p.click('.tarjeta-aprende[data-empieza="si"]');
    if (k < 2) await seguirLeccion();
  }
  await p.waitForSelector('.fin-leccion', { timeout: 40000 });
  await alInicio();
  await p.click('[aria-label="Cuerpo y emociones"]');
  await p.waitForSelector('.franja-aprende');
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="caras-1"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 40000 });
  comprobar((await p.$$('.cara-aprende .trozo-cara')).length === 3, 'la cara se monta con tres trozos');
  await seguirLeccion();
  for (let k = 0; k < 2; k++) {
    await p.waitForSelector('.tarjeta-aprende.por-tocar', { timeout: 40000 });
    comprobar((await p.$$('.tarjeta-aprende .cara-svg')).length === 3, 'tres caritas para elegir');
    await p.click('.tarjeta-aprende[data-empieza="no"] >> nth=0');
    await p.click('.tarjeta-aprende[data-empieza="si"]');
    if (k < 1) await seguirLeccion();
  }
  await p.waitForSelector('.fin-leccion', { timeout: 40000 });
  await alInicio();
});

await paso('aprende: colores, formas, series y «¿cuál sobra?»; texto oscuro en las baldosas de colores claros', async () => {
  const alInicio = async () => {
    for (let k = 0; k < 8 && !(await p.isVisible('[aria-label="Taller de pintar y construir"]')); k++) {
      await p.click('[aria-label="Inicio"], [aria-label="Volver"]');
      await p.waitForTimeout(700);
    }
    await p.waitForSelector('.inicio');
  };
  // Colores: toca las cosas rojas; la de otro color se aparta (sin fallo).
  await p.click('[aria-label="Formas y colores"]');
  await p.waitForSelector('.franja-aprende');
  comprobar((await p.$$('.franja-aprende .leccion-franja')).length === 7, 'la franja de formas y colores tiene 7 lecciones');
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="color-rojo"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 30000 });
  comprobar(await p.$('.muestra-aprende .v-color'), 'se ve el color grande');
  await seguirLeccion();
  await p.waitForSelector('.tarjeta-aprende.por-tocar');
  await p.click('.tarjeta-aprende[data-empieza="no"] >> nth=0');
  comprobar(await p.$('.tarjeta-aprende.apartado') && !(await p.$('.fin-leccion')), 'la cosa de otro color se aparta y sigue');
  for (const t of await p.$$('.tarjeta-aprende[data-empieza="si"]')) await t.click();
  await p.waitForSelector('.fin-leccion', { timeout: 30000 });
  // Formas: toca el círculo entre tres formas.
  await p.click('.fin-leccion [aria-label="Volver"]');
  await p.click('[data-leccion="forma-circulo"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 30000 });
  comprobar((await p.$$('.ejemplos-aprende .v-forma')).length === 3, 'el círculo en tres colores');
  await seguirLeccion();
  await p.waitForSelector('.tarjeta-aprende.por-tocar');
  comprobar((await p.$$('.tarjeta-aprende .v-forma')).length === 3, 'tres formas para elegir');
  await p.click('.tarjeta-aprende[data-empieza="no"] >> nth=0');
  await p.click('.tarjeta-aprende[data-empieza="si"]');
  await p.waitForSelector('.fin-leccion', { timeout: 30000 });
  await alInicio();
  // Lógica: series (toca lo que sigue; el otro se aparta) y ¿cuál sobra?
  await p.click('[aria-label="Lógica"]');
  await p.click('.baldosa.aprende');
  await p.click('[data-leccion="series-1"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 40000 });
  comprobar((await p.$$('.celda-serie')).length === 5 && await p.$('.celda-serie:not(.hueco-serie) .aparece'), 'la serie AB: 4 dibujos y el hueco ya relleno');
  await seguirLeccion();
  for (let k = 0; k < 2; k++) {
    await p.waitForSelector('.opcion-serie', { timeout: 40000 });
    await p.click('.opcion-serie[data-bueno="no"]');
    comprobar(!(await p.$('.fin-leccion, .accion-aprende [aria-label="Seguir"]')), 'el dibujo equivocado no avanza');
    await p.click('.opcion-serie[data-bueno="si"]');
    if (!k) await seguirLeccion();
  }
  await p.waitForSelector('.fin-leccion', { timeout: 40000 });
  await p.click('.fin-leccion [aria-label="Volver"]');
  await p.click('[data-leccion="que-sobra-1"]');
  await p.waitForSelector('.leccion[data-modo="mira"] .accion-aprende [aria-label="Seguir"]', { timeout: 40000 });
  comprobar((await p.$$('.tarjeta-aprende.bien')).length === 3 && await p.$('.tarjeta-aprende.sobra-aprende'), 'tres iguales y uno que sobra');
  await seguirLeccion();
  for (let k = 0; k < 2; k++) {
    await p.waitForSelector('.tarjeta-aprende.por-tocar', { timeout: 40000 });
    await p.click('.tarjeta-aprende[data-empieza="no"] >> nth=0');
    comprobar(!(await p.$('.fin-leccion')), 'uno que no sobra solo se aparta');
    await p.click('.tarjeta-aprende[data-empieza="si"]');
    if (!k) await seguirLeccion();
  }
  await p.waitForSelector('.fin-leccion', { timeout: 40000 });
  await alInicio();
  // Contraste: sobre un color claro (Primeras palabras es amarillo) el rótulo no es blanco; sobre uno oscuro, sí.
  const colorRotulo = async (nombre) => {
    await p.click(`[aria-label="${nombre}"]`);
    await p.waitForSelector('.elegir-juego .baldosa.con-rotulo:not(.aprende)');
    const c = await p.$eval('.elegir-juego .baldosa.con-rotulo:not(.aprende) .rotulo-juego b', (b) => getComputedStyle(b).color);
    await alInicio();
    return c;
  };
  comprobar((await colorRotulo('Primeras palabras')) !== 'rgb(255, 255, 255)', 'sobre el amarillo, el rótulo es oscuro');
  comprobar((await colorRotulo('Formas y colores')) === 'rgb(255, 255, 255)', 'sobre el morado, el rótulo sigue blanco');
});

await paso('sílabas: palmadas de más no valen, dos fallos enseñan las sílabas, y con las justas se acierta', async () => {
  await abrirJuego('Primeras palabras', 'silabas');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .juego-silabas', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const h = await p.$('.juego-silabas');
    const total = Number(await h.getAttribute('data-silabas'));
    if (!fallado) {
      fallado = true;
      for (let vez = 0; vez < 2; vez++) {
        for (let k = 0; k <= total; k++) await p.click('.boton-palmada'); // una de más
        await p.click('[aria-label="Ya está"]');
        await p.waitForTimeout(100);
      }
      await p.waitForSelector('.juego-silabas:not(.explicando)', { timeout: 20000 });
      comprobar(!(await p.$('.fin')), 'tras explicar, aún falta que ella palmee');
    }
    for (let k = 0; k < total; k++) await p.click('.boton-palmada');
    comprobar(Number(await h.getAttribute('data-cuenta')) === total, 'la cuenta de palmadas no coincide');
    await p.click('[aria-label="Ya está"]');
    await siguienteRonda(h);
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('lugar: arrastrar el animal al sitio equivocado vuelve, al segundo fallo va solo, y se acierta en su sitio (también con varias cosas a la vez)', async () => {
  await abrirJuego('Nociones espaciales', 'lugar');
  let fallado = false;
  const arrastrarA = async (zona) => {
    const pz = await (await p.$('.pieza-lugar:not(.puesta)')).boundingBox();
    const sitio = await (await p.$(`.sitio-lugar[data-zona="${zona}"]`)).boundingBox();
    await trazarPor([[pz.x + pz.width / 2, pz.y + pz.height / 2], [sitio.x + sitio.width / 2, sitio.y + sitio.height / 2]], { pasos: 8 });
    await p.waitForTimeout(150);
  };
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .juego-lugar', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const h = await p.$('.juego-lugar');
    await p.waitForTimeout(800);
    if (!fallado) {
      fallado = true;
      const zona = await p.$eval('.pieza-lugar:not(.puesta)', (x) => x.dataset.zona);
      const otra = zona === 'abajo' ? 'arriba' : 'abajo';
      await arrastrarA(otra);
      comprobar(!(await p.$(`.sitio-lugar[data-zona="${otra}"] .pieza-lugar`)), 'el animal se quedó en el sitio equivocado');
      await arrastrarA(otra); // segundo fallo: va solo a su sitio
      await p.waitForSelector('.pieza-lugar.puesta', { timeout: 8000 });
    }
    // Las demás piezas de la ronda (en los niveles altos se piden varias a la vez), cada una a su sitio.
    while (await p.$('.pieza-lugar:not(.puesta)')) {
      const zona = await p.$eval('.pieza-lugar:not(.puesta)', (x) => x.dataset.zona);
      const antes = await p.$$eval('.pieza-lugar.puesta', (x) => x.length);
      await arrastrarA(zona);
      await p.waitForFunction((n) => document.querySelectorAll('.pieza-lugar.puesta').length > n || !document.querySelector('.juego-lugar'), antes, { timeout: 8000 });
    }
    await siguienteRonda(h);
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('escenas: una escena equivocada no vale (casi), y tocando la que cuadra se completa', async () => {
  await abrirJuego('Nociones espaciales', 'escenas');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .juego-escenas', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const h = await p.$('.juego-escenas');
    const buena = await h.getAttribute('data-escena');
    comprobar((await p.$$('.opcion-escena')).length >= 2, 'debe haber al menos dos escenas entre las que elegir');
    if (!fallado) {
      fallado = true;
      const mala = await p.$(`.opcion-escena:not([data-escena="${buena}"])`);
      await mala.click();
      await p.waitForTimeout(500);
      comprobar(!!(await p.$('.juego-escenas')) && (await h.isVisible()), 'una escena equivocada no debe terminar la ronda');
    }
    await p.click(`.opcion-escena[data-escena="${buena}"]`);
    await siguienteRonda(h);
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('ordenar: un tamaño equivocado no se queda, dos fallos ordenan solos, y tocando en orden se completa', async () => {
  await abrirJuego('Lógica', 'ordenar');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .juego-ordenar', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const h = await p.$('.juego-ordenar');
    await p.waitForTimeout(800); // que acabe la animación de entrada de las piezas antes de arrastrarlas (en una máquina lenta tarda más)
    if (!fallado) {
      fallado = true;
      const libre = await p.$eval('.hueco-orden:not(.lleno)', (x) => x.dataset.rango);
      for (let vez = 0; vez < 2; vez++) {
        const pieza = await p.$(`.pieza-orden:not(.puesta):not([data-rango="${libre}"])`);
        const b = await pieza.boundingBox();
        const hueco = await (await p.$('.hueco-orden:not(.lleno)')).boundingBox();
        await trazarPor([[b.x + b.width / 2, b.y + b.height / 2], [hueco.x + hueco.width / 2, hueco.y + hueco.height / 2]], { pasos: 8 });
        await p.waitForTimeout(150);
        if (vez === 0) comprobar((await p.$$('.hueco-orden.lleno')).length === 0, 'un tamaño equivocado se quedó en el hueco');
      }
      await siguienteRonda(h); // tras el segundo fallo se colocan solos y se pasa a la siguiente
      continue;
    }
    while (await p.$('.hueco-orden:not(.lleno)')) {
      const rango = await p.$eval('.hueco-orden:not(.lleno)', (x) => x.dataset.rango);
      await p.click(`.pieza-orden:not(.puesta)[data-rango="${rango}"]`);
      await p.waitForTimeout(60);
    }
    await siguienteRonda(h);
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('intruso: tocar uno de los que van juntos avisa, el segundo fallo explica, y tocar el que sobra acierta', async () => {
  await abrirJuego('Lógica', 'intruso');
  let fallado = false;
  while (!(await p.$('.fin'))) {
    await p.waitForSelector('.fin, .juego-intruso', { timeout: 15000 });
    if (await p.$('.fin')) break;
    const h = await p.$('.juego-intruso');
    if (!fallado) {
      fallado = true;
      await p.click('.celda-intruso:not([data-intruso]) >> nth=0');
      await p.click('.celda-intruso:not([data-intruso]) >> nth=1');
      await p.waitForSelector('.juego-intruso:not(.explicando)', { timeout: 20000 });
      comprobar((await p.$$('.celda-intruso.juntos')).length >= 3, 'la explicación debería rodear a los que van juntos');
      comprobar(!(await p.$('.fin')), 'tras explicar, aún falta que ella toque el que sobra');
    }
    await p.click('.celda-intruso[data-intruso]');
    await siguienteRonda(h);
  }
  await p.waitForSelector('.estrella-fin');
  await p.click('[aria-label="Inicio"]');
});

await paso('temas de temporada: se aplica el de la fecha, se puede cambiar en Familia y todo (mapa, mascota, fondos) lo sigue', async () => {
  await p.setViewportSize({ width: 1180, height: 820 });
  const estado = () => p.evaluate(() => ({
    tema: document.body.dataset.tema,
    decorados: document.querySelectorAll('.mapa .decorado svg').length,
    accesorio: document.querySelectorAll('.mascota .m-accesorio').length,
    cielo: getComputedStyle(document.body).getPropertyValue('--mapa-1').trim(),
  }));
  await p.waitForSelector('.mapa');
  const inicial = await estado();
  comprobar(inicial.tema && inicial.tema !== 'ninguno' && inicial.decorados === 6 && inicial.accesorio >= 1 && inicial.cielo, `tema inicial: ${JSON.stringify(inicial)}`);
  // Fijar Halloween desde Familia: cambia el tema al momento.
  await entrarFamilia('imagenes');
  await p.selectOption('.tarjeta select:has(option[value="ninguno"])', 'halloween');
  await p.waitForFunction(() => document.body.dataset.tema === 'halloween');
  comprobar((await p.textContent('.tarjeta:has(h2:text("Temas de temporada")) .ayuda >> nth=1')).includes('Halloween'), 'Familia no dice qué tema se ve');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  const hallo = await estado();
  comprobar(hallo.tema === 'halloween' && hallo.decorados === 6 && hallo.cielo === '#2c2250', `Halloween: ${JSON.stringify(hallo)}`);
  // Con el tema ninguno, el mapa no lleva decorados ni accesorio.
  await entrarFamilia('imagenes');
  await p.selectOption('.tarjeta select:has(option[value="ninguno"])', 'ninguno');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  const ninguno = await estado();
  comprobar(ninguno.tema === 'ninguno' && ninguno.decorados === 0 && ninguno.accesorio === 0, `sin tema: ${JSON.stringify(ninguno)}`);
  // Dejarlo en automático para el resto de la prueba.
  await entrarFamilia('imagenes');
  await p.selectOption('.tarjeta select:has(option[value="ninguno"])', 'auto');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');

  // Imágenes propias para el tema: un decorado y el personaje de visita sustituyen a los dibujos de la app, y se pueden quitar.
  const png = await readFile(path.join(RAIZ, 'icons', 'icono-512.png'));
  await entrarFamilia('imagenes');
  await p.click('text=Abrir mis imágenes');
  await p.click('.imagenes-tema summary');
  for (const hueco of ['deco-0', 'visita']) {
    const [selector] = await Promise.all([p.waitForEvent('filechooser'), p.click(`.hueco-tema[data-hueco="${hueco}"] .hueco`)]);
    await selector.setFiles({ name: `${hueco}.png`, mimeType: 'image/png', buffer: png });
    await p.waitForSelector(`.hueco-tema[data-hueco="${hueco}"] .con-imagen img`);
  }
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  const propias = await estado();
  comprobar(propias.decorados === 5 && (await p.$$('.mapa .decorado img.img-tema')).length === 2, `imágenes propias en el mapa: ${JSON.stringify(propias)} (decorado + visita)`);
  // En la bienvenida, el personaje de visita sale junto a Estrellita.
  await p.reload();
  await p.waitForSelector('.empezar');
  comprobar((await p.$$('.bienvenida .visita-bienvenida img.img-tema')).length === 1, 'el personaje de visita no sale en la bienvenida');
  await p.click('.empezar');
  await p.waitForSelector('.mapa');
  await entrarFamilia('imagenes');
  await p.click('text=Abrir mis imágenes');
  await p.click('.imagenes-tema summary');
  for (const hueco of ['deco-0', 'visita']) {
    await p.click(`.hueco-tema[data-hueco="${hueco}"] [aria-label="Volver al dibujo de la app"]`);
    await p.waitForSelector(`.hueco-tema[data-hueco="${hueco}"] .hueco:not(.con-imagen)`);
  }
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  const sinPropias = await estado();
  comprobar(sinPropias.decorados === 6 && !(await p.$('.mapa .decorado img.img-tema')), `al quitarlas vuelven los dibujos: ${JSON.stringify(sinPropias)}`);
});

await paso('canjear premio: con estrellas, el regalo lleva a la tienda y se desbloquea', async () => {
  await escribirEstado('estrellas', 200);
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.baldosa');
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  await p.waitForSelector('.elegir-juego');
  await p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0');
  while (!(await p.$('.fin'))) await responderPregunta();
  await p.waitForSelector('.premio.listo');
  await p.click('[aria-label="Canjear premio"]');
  await p.waitForSelector('.tienda .comprar');
  await p.click('.tienda .comprar');
  await p.waitForSelector('.tienda .comprar', { state: 'detached', timeout: 5000 }); // la compra termina y desaparece
  await p.click('[aria-label="Inicio"]');
});

await paso('voz encendida de nuevo', () => conVoz(true));

await paso('voz: una frase que suena no se corta sola porque llegue otra; solo si ella toca o se sale', async () => {
  const r = await p.evaluate(async () => {
    const audio = await import('./core/audio.js');
    const comun = await (await fetch('content/comun.json')).json();
    let pausas = 0;
    const pausar = Audio.prototype.pause;
    Audio.prototype.pause = function () { if (!this.ended) pausas++; return pausar.call(this); };
    const A = comun.bienvenida, B = comun.saludoTienda;
    // 1) dos frases seguidas, sin tocar: la segunda espera, la primera acaba entera.
    audio.callar();
    pausas = 0; // lo que sonara antes no cuenta
    const t0 = performance.now();
    const pa = audio.decir(A);
    const pb = audio.decir(B);
    await Promise.all([pa, pb]);
    const sinTocar = { pausas, ms: performance.now() - t0 };
    // 2) ella toca mientras suena: la nueva sí la corta.
    pausas = 0;
    let suena = false;
    const jugar = Audio.prototype.play;
    Audio.prototype.play = function () { suena = true; return jugar.call(this); };
    const pc = audio.decir(A);
    for (let k = 0; k < 60 && !suena; k++) await new Promise((r) => setTimeout(r, 50)); // que de verdad esté sonando
    await new Promise((r) => setTimeout(r, 100));
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    audio.decir(B);
    await pc;
    const tocando = { pausas };
    audio.callar();
    Audio.prototype.pause = pausar;
    Audio.prototype.play = jugar;
    return { sinTocar, tocando };
  });
  comprobar(r.sinTocar.pausas === 0, `una frase no debe cortarse sola cuando llega otra (cortes: ${r.sinTocar.pausas})`);
  comprobar(r.tocando.pausas >= 1, 'si ella toca la pantalla, la frase nueva sí corta la anterior');
});

await paso('voz: un solo reproductor para todas las frases y, si una grabación se queda parada, el juego sigue', async () => {
  const r = await p.evaluate(async () => {
    const audio = await import('./core/audio.js');
    const frase = (await (await fetch('content/comun.json')).json()).mesaTuTurno;
    const jugar = Audio.prototype.play;
    const usados = new Set();
    Audio.prototype.play = function () { usados.add(this); return jugar.call(this); };
    audio.callar();
    for (let k = 0; k < 6; k++) { const d = audio.decir(frase); await new Promise((x) => setTimeout(x, 120)); audio.callar(); await d; }
    const reproductores = usados.size;
    // La tablet se queda sin sonido: la grabación ni avanza, ni acaba, ni da error.
    Audio.prototype.play = function () { Object.defineProperty(this, 'paused', { value: false, configurable: true }); return new Promise(() => {}); };
    const t0 = performance.now();
    const sigue = await Promise.race([audio.decir(frase).then(() => true), new Promise((x) => setTimeout(() => x(false), 8000))]);
    const ms = performance.now() - t0;
    Audio.prototype.play = jugar;
    audio.callar();
    const despues = await Promise.race([audio.decir(frase).then(() => true), new Promise((x) => setTimeout(() => x(false), 8000))]);
    return { reproductores, sigue, ms, despues };
  });
  comprobar(r.reproductores === 1, `todas las frases usan el mismo reproductor (${r.reproductores})`);
  comprobar(r.sigue, 'una grabación parada no bloquea a quien la espera');
  comprobar(r.despues, 'la frase siguiente vuelve a sonar');
});

await paso('animaciones: destello al tocar, confeti al acertar, se limpian solas y se pueden apagar', async () => {
  // El resto de la prueba va con «reducir movimiento»; aquí se prueban los efectos de verdad.
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  const jugarYAcertar = async () => {
    await p.click(`[aria-label="${asignaturas[0]}"]`, { force: true });
    await p.waitForSelector('.elegir-juego');
  await p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0', { force: true });
    await p.waitForSelector('.opcion');
    await p.tap('.opcion[data-respuesta]');
  };
  try {
    await p.goto(`${URL_APP}?sw`);
    await p.click('.empezar', { force: true });
    await p.waitForSelector('.baldosa');
    await jugarYAcertar();
    await p.waitForSelector('.destello', { timeout: 2000 }); // por el toque a la asignatura
    comprobar(await p.$('.avatar-companero'), 'falta el personaje compañero en la sesión');
    await p.waitForSelector('.particula', { timeout: 3000 });
    await p.waitForFunction(() => document.querySelectorAll('.particula').length === 0, null, { timeout: 6000 });
    // Apagarlas desde Familia: ya no salen partículas.
    await p.click('[aria-label="Inicio"]');
    await entrarFamilia('ajustes');
    await p.getByLabel('Animaciones y efectos', { exact: false }).setChecked(false);
    comprobar(await p.evaluate(() => document.body.classList.contains('sin-animaciones')), 'no se apagaron las animaciones');
    await p.click('[aria-label="Inicio"]');
    await jugarYAcertar();
    await p.waitForSelector('.opcion.bien');
    await p.waitForTimeout(600);
    comprobar((await p.locator('.particula').count()) === 0, 'salen partículas con las animaciones apagadas');
    await p.click('[aria-label="Inicio"]');
    await entrarFamilia('ajustes');
    await p.getByLabel('Animaciones y efectos', { exact: false }).setChecked(true);
    await p.click('[aria-label="Inicio"]');
  } finally {
    await p.emulateMedia({ reducedMotion: 'reduce' });
  }
});

await paso('el repaso inteligente funciona (con cualquiera de los juegos que pueda tocar)', async () => {
  const vistos = new Set();
  for (let vez = 0; vez < 8; vez++) {
    await p.click('[aria-label="Repaso inteligente"]');
    await p.waitForSelector(RAIZ_JUEGO, { timeout: 60000 });
    vistos.add(await p.evaluate((sel) => {
      const raiz = document.querySelector(sel);
      return raiz.classList.contains('opcion') ? 'elegir' : raiz.className.replace('juego-', '').replace('tablero', 'memoria');
    }, RAIZ_JUEGO));
    await p.click('[aria-label="Inicio"]');
    await p.waitForSelector('.inicio');
  }
  console.log(`   (en 8 repasos salieron: ${[...vistos].join(', ')})`);
});

await paso('sesión: una pregunta que ningún juego sabe hacer se salta y se llega igual al final', async () => {
  await p.evaluate(async () => {
    const { ejecutarSesion } = await import('./ui/sesion.js');
    const { cargarTodas, cargarComun } = await import('./core/contenido.js');
    const { cargarJuegosDe } = await import('./games/indice.js');
    const vocales = { ...(await cargarTodas()).find((a) => a.id === 'vocales'), juegos: ['elegir'] };
    await cargarJuegosDe([vocales]);
    const nada = { ...vocales, id: 'nada', juegos: [], items: [{ id: 'x', decir: 'x' }] };
    window.fin = null;
    ejecutarSesion(document.getElementById('app'), { plan: [{ asignatura: vocales, item: vocales.items[0] }, { asignatura: nada, item: nada.items[0] }, { asignatura: vocales, item: vocales.items[1] }], comun: await cargarComun(), alSalir() {} })
      .then((r) => { window.fin = { completa: r.completa, n: r.resultados.length, puntos: document.querySelectorAll('.puntos > *').length }; });
  });
  await responderPregunta();
  await p.waitForSelector('.opcion:not(.descartada)');
  await p.tap('.opcion[data-respuesta]'); // la última: ya no viene otra pantalla
  await p.waitForFunction(() => window.fin);
  const r = await p.evaluate(() => window.fin);
  comprobar(r.completa && r.n === 2 && r.puntos === 2, `la sesión debería terminar con sus 2 preguntas: ${JSON.stringify(r)}`);
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.mapa');
});

await paso('tienda: con sus imágenes subidas, compra un look, una mascota y un compañero y se ven en Mi avatar', async () => {
  await escribirEstado('estrellas', 600);
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.baldosa');
  const png = await readFile(path.join(RAIZ, 'icons', 'icono-512.png'));
  await entrarFamilia('imagenes');
  await p.click('text=Abrir mis imágenes');
  await p.waitForSelector('#seccion-yo');
  const [varias] = await Promise.all([p.waitForEvent('filechooser'), p.click('.anadir-poses')]);
  await varias.setFiles(['look-hada-pie.png', 'look-hada-celebra.png', 'mascota-gato.png', 'comp-nube.png', 'celebra.png', 'pie.png']
    .map((name) => ({ name, mimeType: 'image/png', buffer: png })));
  await p.waitForSelector('#seccion-yo .informe-yo:not(:empty)');
  const informe = await p.textContent('#seccion-yo .informe-yo');
  comprobar(/\(6\)/.test(informe) && !/no reconocido/.test(informe), `informe: ${informe}`);
  // Carga bajo demanda: tras recargar solo está en memoria lo que lleva puesto; lo demás se lee al abrir la tienda.
  await p.reload();
  await p.click('.empezar');
  await p.waitForSelector('.mapa');
  const carga = await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    return { pie: !!im.urlYo('pie'), hada: !!im.urlYo('look-hada-pie'), gato: !!im.urlYo('mascota-gato') };
  });
  comprobar(carga.pie && !carga.hada && !carga.gato, `al arrancar solo debe cargarse lo puesto: ${JSON.stringify(carga)}`);
  await abrirTienda();
  await p.waitForSelector('.rejilla-tienda .elemento');
  await p.waitForSelector('.elemento[aria-label="Hada"] img');
  // La rejilla usa miniaturas: se crean la primera vez que se ve la pestaña y se guardan (yo/mini/…).
  await p.waitForFunction(() => new Promise((ok) => {
    const r = indexedDB.open('estrellitas'); // base real
    r.onsuccess = () => { try { const q = r.result.transaction('imagenes').objectStore('imagenes').get('yo/mini/look-hada-pie'); q.onsuccess = () => ok(!!q.result?.blob); q.onerror = () => ok(false); } catch { ok(false); } };
    r.onerror = () => ok(false);
  }), null, { timeout: 8000 }).catch(() => { throw new Error('no se creó la miniatura yo/mini/look-hada-pie'); });
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  await abrirTienda();
  await p.waitForSelector('.rejilla-tienda .elemento');
  await p.click('.elemento[aria-label="Hada"]');
  await p.click('.tienda .comprar');
  await p.waitForSelector('.tienda .comprar', { state: 'detached', timeout: 5000 });
  comprobar(!!(await p.$('.avatar-grande image')), 'con su look puesto, se ve su imagen');
  await p.click('.pestana[aria-label="Mascotas"]');
  await p.click('.elemento[aria-label="Gatito"]');
  await p.click('.tienda .comprar');
  await p.waitForSelector('.tienda .comprar', { state: 'detached', timeout: 5000 });
  await p.click('.pestana[aria-label="Compañeros"]');
  await p.click('.elemento[aria-label="Nubecita"]');
  await p.click('.tienda .comprar');
  await p.waitForSelector('.tienda .comprar', { state: 'detached', timeout: 5000 });
  await p.waitForTimeout(2400); // termina de celebrar
  comprobar(!!(await p.$('.avatar-grande .av-mascota')) && !!(await p.$('.avatar-grande .av-compania')), 'la mascota y el compañero deben verse a su lado');
  const guardado = await p.evaluate(async () => (await import('./core/tienda.js')).avatarGuardado());
  comprobar(guardado.look === 'look-hada' && guardado.mascota === 'masc-gato' && guardado.compania === 'compa-nube', `avatar guardado: ${JSON.stringify(guardado)}`);
  // Con el look puesto, el mapa la muestra con él y no hay animaciones infinitas dentro de ningún SVG.
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa .yo-mapa .av-mascota');
  const infinitas = await p.evaluate(() => document.getAnimations().filter((a) => a.effect?.target?.closest?.('svg') && a.effect.getComputedTiming().iterations === Infinity).length);
  comprobar(infinitas === 0, `animaciones infinitas dentro de un SVG: ${infinitas}`);
  // Dormir: usa «duerme» o, si falta, su pose de pie.
  const dormida = await p.evaluate(async () => (await import('./ui/yo.js')).dibujarAvatar({ look: 'look-hada', mascota: 'masc-ninguna', compania: 'compa-ninguno' }, { pose: 'duerme', acompanantes: false }).includes('<image'));
  comprobar(dormida, 'dormida debe dibujarse con su look');
  // Dejar todo como estaba.
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    const t = await import('./core/tienda.js');
    for (const k of ['look-hada-pie', 'look-hada-celebra', 'mascota-gato', 'comp-nube', 'look-base-celebra', 'pie']) await im.borrarImagen(`yo/${k}`);
    await t.guardarAvatar({ look: 'look-base', mascota: 'masc-ninguna', compania: 'compa-ninguno' });
  });
  await p.reload();
  await p.click('.empezar');
  await p.waitForSelector('.baldosa');
});

await paso('mi cuarto: lo comprado está en el armario y las camitas, las estrellas ganadas no bajan y a la mascota se la cuida', async () => {
  const antes = await p.evaluate(async () => { const bd = await import('./core/db.js'); return Object.fromEntries(await Promise.all(['estrellas', 'estrellasGanadas', 'desbloqueados', 'avatar', 'cuidados'].map(async (k) => [k, await bd.leer('estado', k)]))); });
  await p.evaluate(async () => {
    const bd = await import('./core/db.js');
    await bd.escribir('estado', 0, 'estrellasGanadas');
    await bd.escribir('estado', {}, 'cuidados');
    await bd.escribir('estado', 9, 'estrellas');
    await bd.escribir('estado', ['look-princesa', 'masc-gato'], 'desbloqueados');
    await bd.escribir('estado', { look: 'look-princesa', mascota: 'masc-gato', compania: 'compa-ninguno' }, 'avatar');
  });
  const valor = await p.evaluate(async () => (await import('./core/tienda.js')).valorDe(['look-princesa', 'masc-gato']));
  await p.reload();
  await p.click('.empezar');
  await p.waitForSelector('.mapa');
  comprobar(Number(await p.textContent('.contador-estrellas.ganadas-total b')) === valor + 9, 'el mapa enseña también todas las estrellas que ha ganado');
  for (const vp of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 1024, height: 640 }]) {
    await p.setViewportSize(vp);
    await p.waitForTimeout(150);
    const pisa = await p.evaluate(() => {
      const y = document.querySelector('.yo-mapa').getBoundingClientRect();
      return [...document.querySelectorAll('.mapa .lugar')].filter((b) => {
        const c = b.getBoundingClientRect();
        return Math.hypot(c.left + c.width / 2 - (y.left + y.width / 2), c.top + c.height / 2 - (y.top + y.height / 2)) < c.width * 0.4;
      }).length;
    });
    comprobar(pisa === 0, `ella no puede tapar un lugar del mapa (${vp.width}×${vp.height})`);
  }
  await p.setViewportSize({ width: 1180, height: 820 });
  await p.click('.yo-mapa');
  await p.waitForSelector('.cuarto-escena');
  comprobar((await p.$$('.percha')).length === 2 && !!(await p.$('.percha.puesto[data-look="look-princesa"]')), 'en el armario están su ropa de siempre y la comprada, con la puesta marcada');
  comprobar(Number(await p.getAttribute('.cuarto-ventana', 'data-ganadas')) === valor + 9, 'la ventana tiene una estrella por cada una ganada');
  for (const vp of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }]) {
    await p.setViewportSize(vp);
    const chicos = await p.$$eval('.pantalla.cuarto button', (l) => l.filter((b) => b.offsetWidth < 64 || b.offsetHeight < 64).map((b) => b.className));
    comprobar(chicos.length === 0, `botones pequeños en su cuarto: ${chicos}`);
  }
  await p.click('.percha:not(.puesto)');
  await p.waitForFunction(() => document.querySelector('.percha[data-look="look-base"]')?.classList.contains('puesto'));
  await p.click('.cuarto-mascota[data-mascota]');
  await p.waitForSelector('.cuida-escena');
  comprobar((await p.getAttribute('.cuida-estado', 'data-pide')) === 'come' && (await p.getAttribute('[data-cuidado="come"]', 'data-barra')) === 'naranja' && !!(await p.$('.globo-pide')), 'llega con hambre: su barra está baja y lo pide');
  // Comer: lo que no se come no cuenta; lo suyo, tantas veces como dice el número.
  await p.click('[data-cuidado="come"]');
  await p.waitForSelector('[data-buena]');
  const quiere = Number(await p.textContent('.pide b'));
  await p.click('.comida-ficha:not([data-buena])');
  comprobar((await p.$$('.hueco-comida.comida')).length === 0, 'lo que no se come no cuenta (ni castiga)');
  // Arrastrándola se ve siempre bajo el dedo (un `translate` en la bandeja la mandaba fuera de la pantalla).
  const ficha = await (await p.$('[data-buena]')).boundingBox();
  await p.mouse.move(ficha.x + 50, ficha.y + 50);
  await p.mouse.down();
  await p.mouse.move(ficha.x + 50, ficha.y - 150, { steps: 4 });
  // (se compara el centro: al cogerla crece un poco; y se espera a que llegue el último movimiento)
  await p.waitForFunction(([x, y]) => { const r = document.querySelector('[data-buena]').getBoundingClientRect(); return Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y) < 12; }, [ficha.x + 50, ficha.y - 150], { timeout: 3000 });
  await p.mouse.move(ficha.x + 50, 20, { steps: 3 }); // se suelta lejos: no cuenta
  await p.mouse.up();
  comprobar((await p.$$('.hueco-comida.comida')).length === 0, 'soltarla lejos no cuenta');
  for (let i = 1; i <= quiere; i++) {
    await p.click('[data-buena]');
    await p.waitForFunction((n) => document.querySelectorAll('.hueco-comida.comida').length === n, i);
  }
  await p.waitForSelector('.cuidar[data-hecho="come"]');
  comprobar((await p.getAttribute('[data-cuidado="come"]', 'data-barra')) === 'verde' && !(await p.$('.globo-pide')), 'al darle de comer, la barra se llena y deja de pedirlo');
  const centro = async (sel) => { const c = await (await p.$(sel)).boundingBox(); return [c.x + c.width / 2, c.y + c.height / 2]; };
  const frota = async (hasta) => {
    const m = await (await p.$('.cuida-mascota')).boundingBox();
    for (let v = 0; v < 4 && !(await p.$(hasta)); v++) {
      await p.mouse.move(m.x + m.width * 0.2, m.y + m.height * 0.3);
      await p.mouse.down();
      for (let y = 0.3; y < 0.85; y += 0.1) {
        await p.mouse.move(m.x + m.width * 0.8, m.y + m.height * y, { steps: 6 });
        await p.mouse.move(m.x + m.width * 0.2, m.y + m.height * (y + 0.05), { steps: 6 });
      }
      await p.mouse.up();
    }
    await p.waitForSelector(hasta);
  };
  // Baño: esponja y ducha (toques de verdad: la mesa no puede quedarse con el dedo después de frotar).
  await p.click('[data-cuidado="bano"]');
  await p.waitForSelector('.mancha');
  await frota('.ducha');
  await p.mouse.click(...(await centro('.ducha')));
  await p.waitForSelector('.cuidar[data-hecho="bano"]');
  await p.click('[data-cuidado="cepillo"]');
  await frota('.lazo-opcion');
  await p.mouse.click(...(await centro('.lazo-opcion')));
  await p.waitForSelector('.cuidar[data-hecho="cepillo"]');
  await p.click('[data-cuidado="pelota"]');
  for (let i = 0; i < 20 && !(await p.$('.cuidar[data-hecho="pelota"]')); i++) {
    const s = await (await p.$('.cuida-suelo')).boundingBox();
    await p.mouse.click(s.x + s.width * (i % 2 ? 0.2 : 0.8), s.y + s.height * 0.92);
    await p.waitForTimeout(350);
  }
  await p.waitForSelector('.cuidar[data-hecho="pelota"]');
  await p.click('[data-cuidado="duerme"]');
  await p.waitForSelector('.luz');
  await p.mouse.click(...(await centro('.luz')));
  await p.waitForSelector('.cuida-mascota.dormida');
  for (let i = 0; i < 20 && !(await p.$('.cuidar[data-hecho="duerme"]')); i++) {
    await p.mouse.click(...(await centro('.cuida-mascota')));
    await p.waitForTimeout(300);
  }
  await p.waitForSelector('.cuidar[data-hecho="duerme"]');
  await p.click('[aria-label="Volver a mi cuarto"]');
  await p.waitForSelector('.cuarto-mascota .corazones');
  comprobar(/5/.test(await p.textContent('.cuarto-mascota .corazones')) && !!(await p.$('.cuarto-mascota .lazo')), 'cinco cuidados = cinco corazones, y se queda con su adorno');
  // El estudio: elige sitio, coloca y hace la foto; queda en el álbum y en el marco.
  await p.click('[aria-label="Hacer una foto"]');
  await p.waitForSelector('.foto-marco[data-sitio="prado"]');
  await p.click('.ficha-foto[data-cosa="playa"]');
  await p.waitForSelector('.foto-marco[data-sitio="playa"]');
  const pieza = async () => p.$eval('.pieza-foto[data-tipo="ella"]', (n) => parseFloat(n.style.left));
  const x0 = await pieza();
  const [cx, cy] = await centro('.pieza-foto[data-tipo="ella"]');
  await p.mouse.move(cx, cy);
  await p.mouse.down();
  await p.mouse.move(cx - 120, cy, { steps: 5 });
  await p.mouse.up();
  comprobar((await pieza()) < x0 - 5, 'se coloca a ella con el dedo');
  await p.click('.foto-mandos [aria-label="Más grande"]');
  await p.click('[aria-label="Hacer la foto"]');
  await p.waitForSelector('.foto-revelada');
  await p.click('[aria-label="Ver mis fotos"]');
  await p.waitForSelector('.fotos-suyas .foto-papel img');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.cuarto-marco.con-foto');
  // Dos días después: las barras han bajado, pero no pierde ningún corazón; en el mapa se ve un globo con lo que pide.
  await p.evaluate(async () => {
    const bd = await import('./core/db.js');
    const c = await bd.leer('estado', 'cuidados');
    for (const k of Object.keys(c.gato.al)) c.gato.al[k] -= 48 * 3600e3;
    await bd.escribir('estado', c, 'cuidados');
    await bd.escribir('estado', { ...(await bd.leer('estado', 'avatar')), mascota: 'masc-gato' }, 'avatar');
  });
  await p.click('.pantalla.cuarto [aria-label="Inicio"]');
  await p.waitForSelector('.yo-mapa .pide-mapa');
  await p.click('.yo-mapa');
  await p.waitForSelector('.cuarto-mascota .globo-pide');
  comprobar(/5/.test(await p.textContent('.cuarto-mascota .corazones')), 'los corazones no se pierden');
  await p.click('.pantalla.cuarto [aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  // Dejar todo como estaba (es la base de datos del navegador de la prueba).
  await p.evaluate(async (a) => {
    const bd = await import('./core/db.js');
    const im = await import('./core/imagenes.js');
    await im.asegurarFotosSuyas();
    if (!im.clavesFotos().length) throw new Error('la foto no se guardó');
    for (const k of im.clavesFotos()) await im.borrarImagen(k);
    for (const [k, v] of Object.entries(a)) await bd.escribir('estado', v, k);
  }, antes);
  await p.reload();
  await p.click('.empezar');
  await p.waitForSelector('.baldosa');
});

await paso('la tienda del avatar se abre y cambia de pestaña', async () => {
  await abrirTienda();
  await p.waitForSelector('.rejilla-tienda .elemento');
  comprobar((await p.$$('.pestana')).length === 3, 'la tienda tiene tres pestañas: looks, mascotas y compañeros');
  comprobar((await p.$$('.rejilla-tienda .elemento')).length >= 13, 'debería haber al menos 13 looks (el primero, el de siempre)');
  await p.click('.pestana[aria-label="Mascotas"]');
  await p.waitForSelector('.rejilla-tienda .elemento');
  comprobar((await p.$$('.rejilla-tienda .elemento')).length >= 7, 'debería haber al menos 7 opciones de mascota (la primera, ninguna)');
  await p.click('.pestana[aria-label="Compañeros"]');
  comprobar((await p.$$('.rejilla-tienda .elemento')).length >= 7, 'debería haber al menos 7 compañeros (el primero, ninguno)');
  await p.click('[aria-label="Inicio"]');
});

await paso('Familia: reto de adultos, progreso, tiempo de juego, voz y aviso de copia', async () => {
  await entrarFamilia('progreso');
  comprobar(await p.$('.fila-progreso'), 'no hay filas de progreso');
  // Los últimos 7 días: lo jugado en esta prueba ya cuenta, y hay tres ideas para casa que se pueden cambiar.
  comprobar(/Ha jugado \d+ días?, .*preguntas?, \d+ a la primera/.test(await p.textContent('.semana-frase')), `falta el resumen de la semana (${await p.textContent('.semana')})`);
  comprobar(/Ha practicado/.test(await p.textContent('.semana-lista')), 'debe decir qué asignaturas ha practicado');
  const ideas = await p.$$eval('[data-idea]', (l) => l.map((x) => x.textContent));
  comprobar(ideas.length === 3, `debe haber 3 ideas para casa y hay ${ideas.length}`);
  await p.click('[aria-label="Otras ideas"]');
  comprobar((await p.$$eval('[data-idea]', (l) => l.map((x) => x.textContent))).join() !== ideas.join(), '«Otras ideas» debe cambiarlas');
  // Cada asignatura, plegada: al tocar su barra (de 64 px) se ve el detalle; arriba, lo que tiene más cerca abre la suya.
  comprobar(!(await p.isVisible('[data-falta="letras/copa"], [data-lecciones="letras"]')), 'el detalle de cada asignatura debe empezar plegado');
  const barra = p.locator('[data-asignatura="letras"] summary');
  comprobar((await barra.boundingBox()).height >= 64, 'la barra de cada asignatura debe medir al menos 64 px');
  await barra.click();
  comprobar(await p.isVisible('[data-lecciones="letras"]'), 'al tocar la asignatura debe verse su detalle');
  await barra.click();
  comprobar(!(await p.isVisible('[data-lecciones="letras"]')), 'al tocarla otra vez se pliega');
  if (await p.$('.mas-cerca')) {
    const [cerca] = (await p.getAttribute('.mas-cerca', 'data-cerca')).split('/');
    await p.click('.mas-cerca .boton');
    comprobar(await p.isVisible(`[data-asignatura="${cerca}"] [data-falta]`) || await p.isVisible(`[data-asignatura="${cerca}"] small`), '«Ver» debe abrir la asignatura más cercana a un trofeo');
  }
  comprobar(await p.$('text=Tiempo de juego'), 'falta el tiempo de juego');
  comprobar(await p.$('label:has-text("Voz en español") select'), 'falta el selector de voz');
  // Nota del modo prueba: la voz natural (grabada) se puede elegir; con una voz del navegador no se usan las grabaciones.
  await pestana('sonido');
  const opciones = await p.$$eval('[data-voz] option', (os) => os.map((o) => [o.value, o.selected]));
  comprobar(opciones[0][0] === '__grabada' && opciones[0][1], `la voz natural debe ser la primera y la elegida: ${JSON.stringify(opciones)}`);
  await p.selectOption('[data-voz]', '');
  comprobar(await p.evaluate(async () => (await import('./core/ajustes.js')).ajustes().vozGrabada === false), 'elegir la del navegador debe apagar las grabaciones');
  await p.selectOption('[data-voz]', '__grabada');
  comprobar(await p.evaluate(async () => (await import('./core/ajustes.js')).ajustes().vozGrabada === true), 'elegir la voz natural debe encender las grabaciones');
  await pestana('progreso');
  comprobar(await p.$('text=Haz una copia de seguridad'), 'falta el aviso de copia');
  // Pestañas: seis, solo se ve una a la vez y el aviso de copia queda fuera (siempre visible).
  comprobar((await p.$$('[data-pestana]')).length === 6, 'Familia debe tener 6 pestañas');
  await pestana('tiempo');
  comprobar(await p.isVisible('text=Tiempo de juego') && !(await p.isVisible('.fila-progreso')), 'la pestaña Tiempo no se ve sola');
  comprobar(await p.isVisible('text=Haz una copia de seguridad'), 'el aviso de copia debe verse en todas las pestañas');
  const botones = await p.$$eval('[data-pestana]', (bs) => bs.map((b) => b.getBoundingClientRect().height));
  comprobar(botones.every((h) => h >= 64), `pestañas de menos de 64 px (${botones.join(', ')})`);
  await pestana('progreso');
});

await paso('misiones en casa: se marcan con foto o sin ella, salen en su álbum, se pueden borrar y van en la copia', async () => {
  if (await p.$('.pantalla.familia')) await pestana('progreso'); else await entrarFamilia('progreso');
  await p.waitForSelector('.misiones');
  comprobar(!(await p.isVisible('.misiones-hechas')), 'sin misiones hechas no se enseña la lista');
  const textos = () => p.$$eval('[data-idea] .mision-botones', (l) => l.map((b) => b.parentElement.firstChild.textContent));
  const contarFotos = () => p.evaluate(async () => (await (await import('./core/db.js')).todos('imagenes')).filter((r) => r.clave.startsWith('mision/')).length);
  const cerrarGrande = async () => { await p.click('.ampliado-album [aria-label="Cerrar"]'); await p.waitForSelector('.ampliado-album', { state: 'detached' }); };
  const [conFoto, sinFoto] = await textos();
  // Una foto apaisada de 2000×1000: se guarda entera y reducida.
  const datos = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 2000; c.height = 1000; const g = c.getContext('2d'); g.fillStyle = '#e36'; g.fillRect(0, 0, 2000, 1000); return c.toDataURL('image/jpeg').split(',')[1]; });
  const [selector] = await Promise.all([p.waitForEvent('filechooser'), p.locator('[data-idea]').nth(0).locator('[aria-label="Hecha, con foto"]').click()]);
  await selector.setFiles({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(datos, 'base64') });
  await p.waitForSelector('.ampliado-album .mision-grande img');
  await cerrarGrande();
  await p.locator('[data-idea]').nth(1).locator('[aria-label="Hecha"]').click();
  await p.waitForSelector('.ampliado-album .mision-grande');
  await cerrarGrande();
  comprobar((await p.$$('.mision-ok')).length === 2, 'las dos ideas deben quedar como hechas');
  const g = await p.evaluate(async () => {
    const bd = await import('./core/db.js');
    const l = await bd.leer('estado', 'misiones');
    const fotos = (await bd.todos('imagenes')).filter((r) => r.clave.startsWith('mision/'));
    const b = await createImageBitmap(fotos[0].blob);
    const copia = await (await import('./core/copia.js')).exportar();
    return { textos: l.map((m) => m.texto), fotos: fotos.length, w: b.width, h: b.height, enCopia: copia.estado.misiones?.length, fotosCopia: copia.imagenes.filter((i) => i.clave.startsWith('mision/')).length };
  });
  comprobar(g.textos.join() === [conFoto, sinFoto].join() && g.fotos === 1, `misiones mal guardadas (${JSON.stringify(g)})`);
  comprobar(g.w === 960 && g.h === 480, `la foto debe guardarse entera y reducida (${g.w}×${g.h})`);
  comprobar(g.enCopia === 2 && g.fotosCopia === 1, 'las misiones y sus fotos deben ir en la copia de seguridad');
  // Tras cerrar y volver a abrir: están en el álbum y las ideas hechas ya no se proponen.
  await p.reload();
  await p.click('.empezar');
  await p.click('[aria-label="Mi álbum"]');
  await p.click('[aria-label="Mis misiones"]');
  comprobar((await p.$$('.mision-album')).length === 2 && (await p.$$('.mision-album img[src^="blob:"]')).length === 1, 'el álbum debe enseñar las dos misiones, una con su foto');
  await p.click('.mision-album:has(img[src^="blob:"])');
  await p.waitForSelector('.ampliado-album .mision-grande img');
  await cerrarGrande();
  await p.click('[aria-label="Inicio"]');
  await entrarFamilia('progreso');
  comprobar(!(await textos()).includes(conFoto), 'una idea hecha no se vuelve a proponer');
  // Borrar: se va la misión y también su foto.
  await p.click('.misiones-hechas summary');
  await p.click('.misiones-lista li:has(img[src^="blob:"]) [aria-label="Borrar la misión"]');
  await p.waitForFunction(() => document.querySelectorAll('.misiones-lista li').length === 1);
  comprobar((await contarFotos()) === 0, 'al borrar la misión debe borrarse su foto');
  await p.click('.misiones-lista [aria-label="Borrar la misión"]');
  await p.waitForSelector('.misiones-hechas', { state: 'hidden' });
});

await paso('dibujos preparados: si la familia borra una imagen que esperaba su turno, no se pide', async () => {
  // Cualquier petición a una imagen que ya no existe deja un aviso en la consola, y eso hace fallar la prueba al final.
  const antes = errores.length;
  const url = await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    const { prepararDibujos } = await import('./ui/ilustraciones.js');
    const clave = im.claveDibujo('🦔');
    await im.guardarImagen(clave, await (await fetch('icons/icono-192.png')).blob());
    const u = im.urlDibujo('🦔');
    prepararDibujos(['🦔']);
    await im.borrarImagen(clave);
    // Y si algo en pantalla la empieza a pintar justo al borrarla, aún se puede leer (la dirección no se da de baja en el acto).
    const fondo = document.createElement('div');
    fondo.style.cssText = `position:fixed;width:40px;height:40px;background-image:url("${u}")`;
    document.body.append(fondo);
    setTimeout(() => fondo.remove(), 1500);
    return u;
  });
  comprobar(url?.startsWith('blob:'), 'la imagen de prueba debía estar puesta');
  await p.waitForTimeout(2500);
  comprobar(errores.length === antes, `se ha pedido una imagen borrada (${errores.slice(antes).join(' | ')})`);
});

await paso('diario: al cambiar de día, los minutos de ayer pasan al resumen semanal', async () => {
  const r = await p.evaluate(async () => {
    const bd = await import('./core/db.js');
    const { diasHasta, hoy, leerDiario } = await import('./core/diario.js');
    const tiempo = await import('./core/tiempo.js');
    const deHoy = await bd.leer('estado', 'tiempo');
    const [ayer] = diasHasta(hoy(), 2);
    await bd.escribir('estado', { fecha: ayer, segundos: 660, extraMinutos: 0 }, 'tiempo');
    await tiempo.cargarTiempo();
    await bd.enSerie('estado/diario', async () => {}); // espera a que se apunte
    const minutos = [(await leerDiario())[ayer]?.s, tiempo.minutosHoy()];
    if (deHoy) { await bd.escribir('estado', deHoy, 'tiempo'); await tiempo.cargarTiempo(); }
    return minutos;
  });
  comprobar(r[0] === 660 && r[1] === 0, `ayer debe quedar apuntado (660 s) y hoy empezar de cero: ${r}`);
});

await paso('Familia → Ajustes: dice si la tablet tiene ya la última versión publicada', async () => {
  let publicada = { version: 'otra', pr: 99, titulo: 'Cambio de prueba', fecha: '2026-12-22T10:00:00Z' };
  // Sin red: una respuesta ilegible (cortarla de verdad deja un aviso en la consola, y aquí cualquier aviso es un fallo).
  const ruta = /version\.json\?red=/;
  await p.route(ruta, (r) => r.fulfill(publicada ? { json: publicada } : { body: 'sin red' }));
  await pestana('ajustes');
  const mirar = async (estado) => {
    await p.locator('.version-app .boton', { hasText: 'Volver a mirar' }).click();
    await p.waitForSelector('.version-estado[data-estado]');
    await p.waitForSelector(`.version-estado[data-estado="${estado}"] .version-frase`);
    return p.textContent('.version-estado');
  };
  const nueva = await mirar('nueva');
  comprobar(/PR #99/.test(nueva) && /Cambio de prueba/.test(nueva), `debe decir qué PR falta (${nueva})`);
  comprobar(await p.isVisible('text=Actualizar ahora'), 'debe ofrecer actualizar');
  publicada = await p.evaluate(async () => (await import('./core/version.js')).leerVersion());
  comprobar(publicada?.version, 'la app publicada debe traer version.json');
  comprobar(/última versión publicada/.test(await mirar('al-dia')), 'debe decir que está al día');
  publicada = null;
  comprobar(/internet/.test(await mirar('sin-conexion')), 'sin conexión debe decirlo');
  await p.unroute(ruta);
  await pestana('progreso');
});

await paso('Mis imágenes: subir, recortar y guardar un favorito', async () => {
  await pestana('imagenes');
  await p.click('text=Abrir mis imágenes');
  const [selector] = await Promise.all([p.waitForEvent('filechooser'), p.click('[aria-label="Añadir personajes"]')]);
  await selector.setFiles(path.join(RAIZ, 'icons', 'icono-512.png'));
  await p.click('[aria-label="Guardar"]');
  await p.waitForSelector('.rejilla-imagenes .con-imagen img');
  await p.waitForSelector('#seccion-personajes .con-imagen img');
  await p.waitForTimeout(600); // deja terminar de escribir en la base de datos
  const tamanos = await p.evaluate(() => new Promise((r) => {
    const q = indexedDB.open('estrellitas');
    q.onsuccess = () => {
      const g = q.result.transaction('imagenes').objectStore('imagenes').getAll();
      g.onsuccess = () => r(g.result.filter((x) => x.clave.startsWith("favoritos/")).map((x) => x.blob.size));
    };
  }));
  comprobar(tamanos.length === 1, `se esperaba 1 favorito guardado y hay ${tamanos.length}`);
  comprobar(tamanos[0] < 200 * 1024, `la imagen ocupa ${Math.round(tamanos[0] / 1024)} KB (demasiado)`);

  // Varias fotos a la vez: se reconocen por el nombre del archivo y sustituyen al dibujo en toda la app.
  const png = await readFile(path.join(RAIZ, 'icons', 'icono-512.png'));
  const [varias] = await Promise.all([p.waitForEvent('filechooser'), p.click('.anadir-varias')]);
  await varias.setFiles([
    { name: 'La Fresa.png', mimeType: 'image/png', buffer: png },
    { name: 'vacaciones.png', mimeType: 'image/png', buffer: png },
  ]);
  await p.waitForSelector('.informe-fotos:not(:empty)');
  const informe = await p.textContent('.informe-fotos');
  comprobar(/toda la app \(1\)/.test(informe) && /A Personajes \(1\): vacaciones/.test(informe), `informe de fotos: ${informe}`);
  await p.click('.fotos-app summary');
  await p.waitForSelector('[data-dibujo="dibujo/1f353"] .con-imagen img');
  // Quitarla otra vez (la copia de seguridad de más abajo espera solo el favorito).
  await p.click('[data-dibujo="dibujo/1f353"] [aria-label="Volver al dibujo de la app"]');
  await p.waitForSelector('[data-dibujo="dibujo/1f353"] .hueco:not(.con-imagen)');
  await p.click('[aria-label="Volver"]');
});

await paso('la copia de seguridad incluye progreso e imágenes', async () => {
  if (!(await p.$('.familia'))) await entrarFamilia();
  await pestana('copias');
  const [descarga] = await Promise.all([p.waitForEvent('download'), p.click('text=Exportar copia')]);
  const copia = JSON.parse(await readFile(await descarga.path(), 'utf8'));
  comprobar(copia.progreso.length > 0 && copia.imagenes.length === 6 && copia.imagenes.filter((i) => i.clave.startsWith("dibujos/")).length === 4, 'copia incompleta');
  await p.click('[aria-label="Inicio"]');
});

await paso('importar una copia: la dañada no cambia nada; la buena pregunta antes y sustituye todo de una vez', async () => {
  const foto = () => p.evaluate(async () => {
    const bd = await import('./core/db.js');
    return JSON.stringify([(await bd.todos('progreso')).length, await bd.leer('estado', 'estrellas'), (await bd.todos('imagenes')).length]);
  });
  const original = await p.evaluate(async () => JSON.stringify(await (await import('./core/copia.js')).exportar()));
  const antes = await foto();
  const importar = (texto) => p.evaluate(async (t) => { try { await (await import('./core/copia.js')).importar(JSON.parse(t)); return 'bien'; } catch (e) { return e.message; } }, texto);
  const copia = JSON.parse(original);
  for (const mala of [{ ...copia, estado: null }, { ...copia, progreso: [{ id: 'roto' }] }, { ...copia, estado: { ...copia.estado, estrellas: 1 }, version: 99 }]) {
    comprobar((await importar(JSON.stringify(mala))) !== 'bien', 'una copia dañada debe rechazarse');
    comprobar((await foto()) === antes, 'una copia dañada no debe cambiar nada');
  }
  // Un fallo a mitad de guardar (sin espacio) deja todo como estaba.
  await p.evaluate(() => { const put = IDBObjectStore.prototype.put; window.arreglarPut = () => { IDBObjectStore.prototype.put = put; }; IDBObjectStore.prototype.put = function (...a) { if (this.name === 'estado') throw new DOMException('sin espacio', 'QuotaExceededError'); return put.apply(this, a); }; });
  comprobar((await importar(JSON.stringify({ ...copia, progreso: copia.progreso.slice(0, 1) }))) !== 'bien', 'debería fallar sin espacio');
  await p.evaluate(() => window.arreglarPut());
  comprobar((await foto()) === antes, 'un fallo a mitad no debe perder nada');
  // La buena, desde Familia: si no se confirma, no cambia nada.
  const archivo = { name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...copia, progreso: copia.progreso.slice(0, 2) })) };
  await entrarFamilia('copias');
  p.removeAllListeners('dialog');
  let mensaje = '';
  p.once('dialog', (d) => { mensaje = d.message(); d.dismiss(); });
  let [sel] = await Promise.all([p.waitForEvent('filechooser'), p.click('text=Importar copia')]);
  await sel.setFiles(archivo);
  await p.waitForTimeout(500);
  comprobar(/2 ítems de progreso/.test(mensaje) && /Sustituirá TODO/.test(mensaje), `debe preguntar antes de sustituir (dijo: «${mensaje}»)`);
  comprobar((await foto()) === antes, 'sin confirmar no cambia nada');
  p.on('dialog', (d) => d.accept());
  [sel] = await Promise.all([p.waitForEvent('filechooser'), p.click('text=Importar copia')]);
  await sel.setFiles(archivo);
  await p.waitForSelector('.empezar');
  comprobar(JSON.parse(await foto())[0] === 2, 'la copia confirmada sustituye el progreso');
  comprobar((await importar(original)) === 'bien' && (await foto()) === antes, 'la copia entera se recupera igual');
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.mapa');
});

await paso('Mis imágenes por apartados: una foto de la familia con su nombre sale como ficha en los juegos en familia', async () => {
  await p.waitForSelector('.mapa'); // el paso anterior termina con «Inicio»: esperar a que llegue antes de abrir Familia
  await entrarFamilia('imagenes');
  await p.click('text=Abrir mis imágenes');
  await p.waitForSelector('#seccion-personajes');
  for (const id of ['personajes', 'familia', 'dibujos', 'temas', 'cuadros', 'sitio']) {
    comprobar(!!(await p.$(`#seccion-${id} .usos`)) || id === 'dibujos', `el apartado ${id} debe decir para qué se usa`);
  }
  comprobar(!!(await p.$('#seccion-dibujos .usos')), 'el apartado de dibujos debe decir para qué se usa');
  const [selector] = await Promise.all([p.waitForEvent('filechooser'), p.click('[aria-label="Añadir fotos de la familia"]')]);
  await selector.setFiles(path.join(RAIZ, 'icons', 'icono-512.png'));
  await p.click('[aria-label="Guardar"]');
  await p.waitForSelector('#seccion-familia .hueco-celda[data-clave^="familia/"]');
  p.removeAllListeners('dialog');
  p.once('dialog', (d) => d.accept('papá'));
  await p.click('#seccion-familia [aria-label="Poner nombre"]');
  await p.waitForSelector('#seccion-familia .nombre-imagen:has-text("papá")');
  p.on('dialog', (d) => d.accept());
  await p.click('[aria-label="Volver"]');
  await p.click('.abrir-mesa'); // desde Familia (sirve aunque se haya acabado el tiempo de hoy)
  await p.waitForSelector('.mesa-menu');
  await tocarJuegoMesa('tres');
  await p.click('.jugador-tarjeta[data-jugador="1"] .ficha-grande');
  comprobar(!!(await p.$('.ficha-opcion[data-ficha^="familia/"][aria-label="papá"]')), 'la foto de la familia con su nombre debe salir como ficha');
  await p.click('.ficha-opcion[data-ficha^="familia/"]');
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.familia');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('álbum: los favoritos subidos salen en «Mis personajes» (silueta hasta ganarlos)', async () => {
  await p.click('[aria-label="Mi álbum"]');
  await p.waitForSelector('.album');
  await p.click('.pestana[data-pagina="personajes"]');
  await p.waitForSelector('.personaje-album');
  comprobar((await p.$$('.personaje-album')).length === 2, 'debería haber un hueco de personaje por cada favorito (el de antes y «vacaciones»)');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('álbum: «Mi familia» enseña sus fotos con nombre y se ven en grande', async () => {
  await p.click('[aria-label="Mi álbum"]');
  await p.waitForSelector('.album');
  await p.click('.pestana[data-pagina="familia"]');
  await p.waitForSelector('.persona-album');
  comprobar((await p.$$('.persona-album')).length === 1, 'debería haber una tarjeta por cada foto de la familia');
  comprobar((await p.textContent('.persona-album .nombre-persona')) === 'papá', 'la tarjeta debe llevar su nombre');
  await p.click('.persona-album');
  await p.waitForSelector('.ampliado-album .persona-grande img');
  comprobar((await p.textContent('.ampliado-album .persona-grande b')) === 'papá', 'en grande también se lee su nombre');
  await p.click('.ampliado-album [aria-label="Cerrar"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('colorear mis personajes: dibujo de líneas con el original al lado, lápiz, bote y guardar', async () => {
  await p.click('[aria-label="Taller de pintar y construir"]');
  await p.click('[aria-label="Colorear mis personajes"]');
  await p.waitForSelector('.personaje-elegir');
  // Las fichas se ven enteras y no se pisan (antes se aplastaban unas sobre otras al haber muchos personajes).
  const solapes = await p.$$eval('.personaje-elegir', (l) => {
    const r = l.map((x) => x.getBoundingClientRect());
    let malas = r.filter((b) => b.width < 100 || b.height < 100).length;
    for (let i = 1; i < r.length; i++) if (r[i].top < r[i - 1].bottom - 2 && r[i].left < r[i - 1].right - 2 && r[i].right > r[i - 1].left + 2) malas++;
    return malas;
  });
  comprobar(solapes === 0, `${solapes} fichas de personajes aplastadas o solapadas`);
  // Sin ganar ninguno, todos están bloqueados (silueta) y tocarlos no abre nada.
  comprobar((await p.$$('.personaje-elegir:not(.bloqueado)')).length === 0, 'sin haberlos ganado, ningún personaje debería poder colorearse');
  await p.click('.personaje-elegir >> nth=0');
  comprobar(!(await p.$('.capa-lineas')), 'un personaje bloqueado no debería abrirse');
  // Se ganan jugando: aquí se da uno por ganado y entonces se puede colorear.
  await p.evaluate(async () => {
    const bd = await import('./core/db.js');
    const im = await import('./core/imagenes.js');
    const estado = (await bd.leer('estado', 'coleccion')) || {};
    estado.personajes = [im.clavesFavoritos()[0]];
    await bd.escribir('estado', estado, 'coleccion');
  });
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Colorear mis personajes"]');
  await p.waitForSelector('.personaje-elegir:not(.bloqueado)');
  await p.click('.personaje-elegir:not(.bloqueado) >> nth=0');
  await p.waitForSelector('.capa-lineas');
  await p.waitForTimeout(500);
  const lineas = await p.$eval('.capa-lineas', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 100) n++; return n; });
  comprobar(lineas > 500, `el dibujo de líneas está vacío (${lineas})`);
  comprobar(!!(await p.$('.referencia-personaje img')), 'falta el original de referencia');
  const pixel = (x, y) => p.$eval('.capa-color', (c, [x, y]) => Array.from(c.getContext('2d').getImageData(x, y, 1, 1).data), [x, y]);
  const caja = await (await p.$('.capas-colorear')).boundingBox();
  const aPantalla = (x, y) => [caja.x + (x / 900) * caja.width, caja.y + (y / 900) * caja.height];
  // Lápiz: pinta dentro del personaje (el centro del icono) con el color elegido.
  await p.click('[aria-label="rojo"]');
  const [cx, cy] = aPantalla(450, 450);
  await trazarPor([[cx - 20, cy], [cx + 20, cy + 10]]);
  const tras = await pixel(450, 455);
  comprobar(tras[0] > 200 && tras[1] < 80 && tras[3] === 255, `el lápiz no pintó de rojo: ${tras}`);
  // Bote: rellena una zona de otro color.
  await p.click('[aria-label="azul"]');
  await p.click('[aria-label="Bote de pintura"]');
  const [bx, by] = aPantalla(450, 250);
  await p.mouse.click(bx, by);
  const relleno = await pixel(450, 250);
  comprobar(relleno[3] === 255 && !(relleno[0] === 255 && relleno[1] === 255 && relleno[2] === 255), `el bote no rellenó: ${relleno}`);
  await p.click('[aria-label="Deshacer"]');
  // Zoom para pintar zonas pequeñas: acercar agranda el dibujo dentro del visor y alejar lo deja como estaba.
  await p.click('[aria-label="Acercar"]');
  await p.waitForTimeout(150);
  await p.click('[aria-label="Acercar"]');
  await p.waitForTimeout(150);
  const ancho = async () => (await (await p.$('.capa-color')).boundingBox()).width;
  comprobar(Math.abs((await ancho()) - caja.width * 3) < 6, `con zoom el dibujo debería medir el triple (${await ancho()} frente a ${caja.width})`);
  await p.click('[aria-label="Alejar"]');
  await p.waitForTimeout(150);
  await p.click('[aria-label="Alejar"]');
  await p.waitForTimeout(150);
  comprobar(Math.abs((await ancho()) - caja.width) < 6, 'al alejar el dibujo no vuelve a su tamaño');
  await p.click('[aria-label="Guardar en mi álbum"]');
  await p.waitForTimeout(500);
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('el personaje que sale al terminar un juego es suyo: está en el álbum y en el taller', async () => {
  // Nota de la familia (29 dic.): salía uno al azar en cada final, pero casi nunca se guardaba y luego no estaba en ningún sitio.
  if (!(await p.$('.mapa'))) await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  const im = "import('./core/imagenes.js')";
  await escribirEstado('coleccion', { pegatinas: [], sesiones: 0, dominadosPremiados: 999, pendientes: 0, personajes: [] }); // esta sesión no da pegatinas
  const total = await p.evaluate(`(async () => {
    const { clavesFavoritos, guardarImagen } = await ${im};
    for (let i = clavesFavoritos().length; i < 2; i++) { // si se ejecuta este paso suelto, aún no hay ninguno subido
      const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
      c.getContext('2d').fillRect(8 + i * 8, 8, 30, 40);
      await guardarImagen('favoritos/suelto-' + i, await new Promise((r) => c.toBlob(r, 'image/png')));
    }
    return clavesFavoritos().length;
  })()`);
  for (let k = 1; k <= total + 1; k++) { // cada sesión gana uno; la última, con todos ganados, enseña uno de los suyos
    await p.click('[aria-label="Vocales"]');
    await p.waitForSelector('.elegir-juego');
    await p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0');
    while (!(await p.$('.fin'))) await responderPregunta();
    const visto = await p.evaluate(`(async () => {
      const { clavesFavoritos, urlImagen } = await ${im};
      const src = document.querySelector('.favorito-premio img')?.src;
      return { clave: clavesFavoritos().find((c) => urlImagen(c) === src), nuevo: !!document.querySelector('.favorito-premio.nuevo') };
    })()`);
    const suyos = (await p.evaluate(async () => (await import('./core/db.js')).leer('estado', 'coleccion'))).personajes;
    comprobar(visto.clave && suyos.includes(visto.clave), `sesión ${k}: el que sale (${visto.clave}) no está entre los suyos (${suyos})`);
    comprobar(suyos.length === Math.min(k, total) && visto.nuevo === (k <= total), `sesión ${k}: ${suyos.length} ganados, nuevo ${visto.nuevo}`);
    await p.click('.fin [aria-label="Inicio"]');
    await p.waitForSelector('.mapa');
    if (k > 1) continue;
    await p.click('[aria-label="Mi álbum"]');
    await p.click('.pestana[data-pagina="personajes"]');
    await p.waitForSelector(`[data-personaje="${visto.clave}"]`);
    await p.click('[aria-label="Inicio"]');
    await p.waitForSelector('.mapa');
    await p.click('[aria-label="Taller de pintar y construir"]');
    await p.click('[aria-label="Colorear mis personajes"]');
    await p.click(`.personaje-elegir[data-personaje="${visto.clave}"]`);
    await p.waitForSelector('.capa-lineas');
    await p.click('[aria-label="Volver"]');
    await p.click('[aria-label="Volver"]');
    await p.click('[aria-label="Inicio"]');
    await p.waitForSelector('.mapa');
  }
});

await paso('modo prueba: datos aparte, notas y salida sin tocar los datos reales', async () => {
  const contar = (nombreBD) => p.evaluate((n) => new Promise((r) => {
    const q = indexedDB.open(n);
    q.onsuccess = () => {
      const bd = q.result;
      if (!bd.objectStoreNames.contains('progreso')) { bd.close(); return r(0); }
      const g = bd.transaction('progreso').objectStore('progreso').count();
      g.onsuccess = () => { bd.close(); r(g.result); };
    };
  }), nombreBD);
  await p.waitForSelector('.inicio'); // el paso anterior termina volviendo al inicio
  await entrarFamilia();
  const realesAntes = await contar('estrellitas');
  // Una imagen de la familia guardada en la base real debe verse también en modo prueba (y sobrevivir al borrar los datos de prueba).
  await p.evaluate(() => new Promise((r) => {
    const q = indexedDB.open('estrellitas');
    q.onsuccess = () => {
      const t = q.result.transaction('imagenes', 'readwrite');
      t.objectStore('imagenes').put({ clave: 'favoritos/prueba-modo', blob: new Blob(['x'], { type: 'image/png' }), fecha: '2026-01-01' });
      t.oncomplete = () => { q.result.close(); r(); };
    };
  }));
  await p.evaluate(async () => (await import('./core/ajustes.js')).guardarAjustes({ preguntasPorSesion: 7 }));
  await pestana('ajustes');
  await p.click('text=Entrar en modo prueba');
  await p.waitForSelector('.empezar');
  await p.click('.empezar');
  await p.waitForSelector('.saludo'); // los datos de prueba empiezan de cero
  comprobar(await p.evaluate(async () => (await import('./core/ajustes.js')).ajustes().preguntasPorSesion) === 7,
    'los ajustes de Familia deben conservarse también en modo prueba');
  // Reiniciar el progreso (aquí el de prueba) no toca los ajustes ni las imágenes.
  comprobar(await p.evaluate(async () => {
    const { borrarTodo } = await import('./core/copia.js');
    const { cargarAjustes } = await import('./core/ajustes.js');
    await borrarTodo();
    return (await cargarAjustes()).preguntasPorSesion;
  }) === 7, 'borrar el progreso no debe tocar los ajustes');
  comprobar(await p.evaluate(async () => !!(await import('./core/imagenes.js')).urlImagen('favoritos/prueba-modo')),
    'las imágenes de la familia deben verse también en modo prueba');
  await pasarSaludo();
  await p.waitForSelector('.franja-prueba');
  // En modo prueba no hay asignaturas cerradas (el adulto debe poder probar todos los juegos).
  await p.waitForSelector('.mapa .lugar.baldosa');
  comprobar(!(await p.$('.lugar.bloqueado')), 'en modo prueba no debería haber asignaturas bloqueadas');
  // El adulto puede ver los 🔒 como los ve ella (Familia) y volver a abrirlo todo.
  await entrarFamilia('ajustes');
  comprobar(!(await p.$('button:has-text("Importar copia")')) && !(await p.$('button:has-text("Exportar copia")')) && !!(await p.$('.copias-en-prueba')), 'en modo prueba no se hacen ni importan copias');
  await p.locator('label.ajuste', { hasText: 'ver los candados' }).locator('input').check();
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa .lugar.baldosa');
  comprobar(await p.$('.lugar.bloqueado'), 'simulando los bloqueos debería verse alguna asignatura cerrada');
  await entrarFamilia('ajustes');
  await p.locator('label.ajuste', { hasText: 'ver los candados' }).locator('input').uncheck();
  // «La primera vez de ella»: dice si la introducción de la partida real ya se vio y deja verla en modo prueba sin marcar nada.
  const textoPrimera = await p.textContent('.primera-vez');
  comprobar(/YA está hecha/.test(textoPrimera) || /NO se ha visto/.test(textoPrimera), 'Familia dice si la introducción de la partida real ya se vio');
  const antesReal = await p.evaluate(async () => (await import('./core/db.js')).leerReal('estado', 'saludoHecho'));
  await p.click('button[aria-label="Ver la introducción"]');
  await p.waitForSelector('.pantalla.saludo');
  await pasarSaludo(); // desde Familia no marca nada: al terminar vuelve a ella
  await p.waitForSelector('.pantalla.familia');
  comprobar(antesReal === await p.evaluate(async () => (await import('./core/db.js')).leerReal('estado', 'saludoHecho')), 'ver la introducción en modo prueba no cambia la partida real');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa .lugar.baldosa');
  comprobar(!(await p.$('.lugar.bloqueado')), 'al quitar la simulación todo vuelve a estar abierto');
  // Jugar una pregunta en modo prueba
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  await p.waitForSelector('.elegir-juego');
  await p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0');
  await responderPregunta();
  // Apuntar una nota
  await p.click('[aria-label="Anotar"]');
  await p.fill('.dialogo-nota textarea', 'Nota de prueba automática');
  await p.click('text=Guardar nota');
  await p.click('[aria-label="Inicio"]');
  comprobar(await contar('estrellitas') === realesAntes, 'el modo prueba ha cambiado los datos reales');
  comprobar(await contar('estrellitas-prueba') >= 1, 'el modo prueba no guarda su propio progreso');
  await entrarFamilia();
  comprobar(await p.$('.lista-notas >> text=Nota de prueba automática'), 'la nota no aparece en Familia');
  await p.click('text=Salir del modo prueba');
  await p.waitForSelector('.empezar');
  await p.click('.empezar');
  await p.waitForSelector('.baldosa');
  comprobar(!(await p.$('.franja-prueba')), 'sigue la franja de prueba tras salir');
  comprobar(await p.evaluate(async () => !!(await import('./core/imagenes.js')).urlImagen('favoritos/prueba-modo')),
    'la imagen de la familia debe seguir tras salir del modo prueba');
  await p.evaluate(async () => (await import('./core/ajustes.js')).guardarAjustes({ preguntasPorSesion: 5 }));
  await p.evaluate(() => new Promise((r) => {
    const q = indexedDB.open('estrellitas');
    q.onsuccess = () => { const t = q.result.transaction('imagenes', 'readwrite'); t.objectStore('imagenes').delete('favoritos/prueba-modo'); t.oncomplete = () => { q.result.close(); r(); }; };
  }));
});

/** Resuelve la prueba del reino que está en pantalla, con toques de verdad y equivocándose a propósito donde se pide (`mal`). */
async function resolverReino(id, k, { mal = false } = {}) {
  const z = `.zona-reino[data-prueba="${k}"]`;
  const ronda = (r) => p.waitForFunction(([q, n]) => Number(document.querySelector(q)?.dataset.ronda || 0) === n, [z, r]);
  await p.waitForSelector(z);
  if (id === 'jardin') {
    for (let r = 0; r < 2; r++) {
      await ronda(r);
      await p.waitForFunction(([q, n]) => document.querySelector(q).dataset.melodia?.split(',').length === n, [z, (k < 2 ? 3 : 4) + r]);
      const escuchada = async () => { await p.waitForTimeout(200); await p.waitForSelector('.escuchando', { state: 'detached' }); await p.waitForTimeout(900); };
      await p.waitForSelector('.escuchando');
      await escuchada();
      const notas = (await p.getAttribute(z, 'data-melodia')).split(',');
      if (mal && !r) {
        const mala = ['0', '1', '2', '3'].find((x) => x !== notas[0]);
        for (let f = 0; f < 2; f++) { await p.click(`[data-flor="${mala}"]`); await p.waitForSelector('.escuchando'); await escuchada(); }
        comprobar(!!(await p.$(`.pista[data-flor="${notas[0]}"]`)), 'al segundo fallo brilla la flor que toca');
      }
      for (const f of notas) await p.click(`[data-flor="${f}"]`);
    }
  } else if (id === 'baile' && k % 2 === 0) {
    await p.waitForSelector(`${z} .cosa-reino`);
    const cosas = await p.$$eval('.cosa-reino', (l) => l.map((x) => x.dataset.cosa));
    if (mal) {
      await p.click(`.cosa-reino[data-cosa="${cosas[1]}"]`);
      await p.click(`.sombra-reino[data-cosa="${cosas[2]}"]`);
      comprobar(!(await p.$('.sombra-reino.lista')), 'la sombra equivocada no se queda la cosa');
      await p.dragAndDrop(`.cosa-reino[data-cosa="${cosas[0]}"]`, `.sombra-reino[data-cosa="${cosas[0]}"]`);
      cosas.shift();
    }
    for (const c of cosas) { await p.click(`.cosa-reino[data-cosa="${c}"]`); await p.click(`.sombra-reino[data-cosa="${c}"]`); }
  } else if (id === 'baile') {
    for (let r = 0; r < 2; r++) {
      await ronda(r);
      await p.click(`${z} .ya-reino`);
      await p.waitForSelector(`${z} [data-opcion]`);
      const buena = await p.getAttribute(z, 'data-falta');
      if (mal && !r) {
        for (let f = 0; f < 2; f++) await p.click(`[data-opcion]:not([data-opcion="${buena}"])`);
        comprobar(!!(await p.$(`.pista[data-opcion="${buena}"]`)), 'al segundo fallo brilla la cosa que falta');
      }
      await p.click(`[data-opcion="${buena}"]`);
    }
  } else if (id === 'picnic' && k === 0) {
    await p.waitForSelector(`${z} .fruta-reino`);
    const pide = await p.$$eval('.nube-reino > div', (l) => l.map((d) => d.children.length));
    const frutas = await p.evaluate(() => [...document.querySelectorAll('.nube-reino > div')].map((d) => d.firstChild.firstChild.alt || d.textContent[0]));
    for (const [i, n] of pide.entries()) for (let c = 0; c < n; c++) await p.click(`.fruta-reino[data-fruta="${frutas[i]}"]:not(.usada)`);
  } else if (id === 'picnic') {
    await p.waitForSelector(`${z}[data-pedido]`);
    const pedido = JSON.parse(await p.getAttribute(z, 'data-pedido'));
    if (mal) { // una de más: no vale; se saca tocando la cesta
      for (let c = 0; c <= pedido[0].cuantas; c++) await p.click(`.fruta-reino[data-fruta="${pedido[0].fruta}"]:not(.usada)`);
      await p.click('.ya-reino');
      await p.waitForTimeout(200);
      comprobar(!!(await p.$(`${z} .ya-reino`)) && !(await p.$('.fruta-reino.pista')), 'con frutas de más no se gana');
      await p.click('.cesta-reino');
      comprobar((await p.$$('.fruta-reino.usada')).length === pedido[0].cuantas, 'tocar la cesta saca la última fruta');
      await p.click('.ya-reino');
      comprobar(!!(await p.$('.fruta-reino.pista')), 'al segundo fallo brillan las que faltan');
      pedido.shift();
    }
    if (k >= 2) comprobar(await p.$eval('.nube-reino', (x) => !x.classList.contains('tapada')), 'la nube se ve antes de empezar');
    for (const x of pedido) for (let c = 0; c < x.cuantas; c++) await p.click(`.fruta-reino[data-fruta="${x.fruta}"]:not(.usada)`);
    if (k >= 2) {
      comprobar(await p.$eval('.nube-reino', (x) => x.classList.contains('tapada')), 'la nube se esconde al empezar');
      await p.click('.nube-reino');
      comprobar(await p.$eval('.nube-reino', (x) => !x.classList.contains('tapada')), 'tocarla la enseña otra vez');
    }
    await p.click('.ya-reino');
  } else if (id === 'lago' && k % 2 === 0) {
    for (let r = 0; r < 3; r++) {
      await ronda(r);
      await p.waitForSelector(`${z} [data-raro]:not(.hallado)`);
      if (mal && !r) {
        for (let f = 0; f < 2; f++) await p.click('.espejo-reino:not([data-raro])');
        comprobar(!!(await p.$('[data-raro].pista')), 'al segundo fallo brilla el espejo diferente');
      }
      await p.click('[data-raro]');
    }
  } else if (id === 'lago') {
    for (let r = 0; r < 2; r++) {
      await ronda(r);
      await p.waitForSelector(`${z} [data-igual]:not(.hallado)`);
      if (mal && !r) {
        await p.click('.espejo-reino:not([data-igual])');
        await p.click('[data-igual]');
        comprobar(!(await p.$('.hallado')), 'dos diferentes no valen');
      }
      for (const x of await p.$$('[data-igual]')) await x.click();
    }
  } else if (id === 'torre' && k % 2 === 0) {
    await p.waitForSelector(`${z} .pieza-reino`);
    for (const x of await p.$$('.pieza-reino')) for (let n = Number(await x.getAttribute('data-faltan')); n > 0; n--) await x.click();
  } else if (id === 'torre') {
    await p.waitForSelector(`${z} .pieza-reino`);
    const total = (await p.$$('.pieza-reino')).length;
    for (let i = 0; i < total; i++) {
      const piezas = await p.$$('.pieza-reino');
      if (Number(await piezas[i].getAttribute('data-trozo')) === i) continue;
      await piezas[i].click();
      await (await p.$(`.pieza-reino[data-trozo="${i}"]`)).click();
    }
  } else if (k % 2 === 0) {
    await p.waitForSelector(`${z} .juego-laberinto`);
    const { camino, cols } = await p.$eval('.juego-laberinto', (x) => ({ camino: JSON.parse(x.dataset.camino), cols: Number(x.dataset.cols) }));
    const punto = (celda) => p.evaluate(([x, y]) => {
      const l = document.querySelector('.lienzo-laberinto');
      const q = new DOMPoint(x, y).matrixTransform(l.getScreenCTM());
      return [q.x, q.y];
    }, [(celda % cols) * 10 + 5, Math.floor(celda / cols) * 10 + 5]);
    await p.mouse.move(...await punto(camino[0]));
    await p.mouse.down();
    for (const c of camino) await p.mouse.move(...await punto(c), { steps: 3 });
    await p.mouse.up();
  } else {
    await p.waitForSelector(`${z} .mano-reino.encendida`);
    let manos = await p.getAttribute(z, 'data-manos');
    // Una sola mano no hace reír; las dos a la vez, sí.
    await p.dispatchEvent(`[data-mano="${manos.split(',')[0]}"]`, 'pointerdown');
    comprobar(await p.getAttribute(z, 'data-manos') === manos, 'con una mano sola no basta');
    while (manos) {
      for (const m of manos.split(',')) await p.dispatchEvent(`[data-mano="${m}"]`, 'pointerdown');
      const antes = manos;
      manos = await p.getAttribute(z, 'data-manos');
      comprobar(manos !== antes, 'las dos manos a la vez hacen reír al dragón');
    }
  }
}

/** El Reino vive en «Jugamos en familia», pestaña Aventuras. */
async function abrirReino() {
  await p.click('[aria-label="Jugamos en familia"]');
  await tocarJuegoMesa('reino');
}
await paso('El Reino de las Estrellas Perdidas: cuatro pruebas por parada que se guardan una a una, pistas al segundo fallo, y el castillo termina la aventura', async () => {
  await escribirEstado('reino', { hechas: 0, aventuras: 0 });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await abrirReino();
  await p.click('.jugar-reino');
  const guardado = () => p.evaluate(async () => (await import('./core/reino.js')).leerReino());
  const captura = async (nombre) => { if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `reino-${nombre}.png`) }); };
  const entrar = async (id) => {
    await p.waitForSelector(`.lugar-reino.toca[data-parada="${id}"]`);
    await p.waitForTimeout(700); // la princesa acaba de llegar
    await p.click(`[data-parada="${id}"]`);
  };
  const jugarDesde = async (i, id, desde = 0) => {
    for (let k = desde; k < 4; k++) {
      await p.waitForSelector(`.reino-${id} .zona-reino[data-prueba="${k}"] button`);
      const chicos = await p.$$eval('.reino button', (l) => l.map((b) => b.getBoundingClientRect()).filter((r) => r.width && Math.min(r.width, r.height) < 63.5).length);
      comprobar(!chicos, `botones de menos de 64 px en ${id} (prueba ${k + 1}): ${chicos}`);
      const fuera = await p.$$eval('.zona-reino button', (l) => l.map((b) => b.getBoundingClientRect()).filter((r) => r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)).length);
      comprobar(!fuera, `botones fuera de la pantalla en ${id} (prueba ${k + 1}): ${fuera}`);
      comprobar(!/null|undefined|NaN/.test(await p.innerText('.reino')), `texto suelto en ${id} (prueba ${k + 1})`);
      await p.waitForTimeout(500);
      await captura(`${id}-${k + 1}`);
      await resolverReino(id, k, { mal: k < 2 });
      if (k < 3) await p.waitForFunction((n) => document.querySelector('.hueco-zona .pruebas-reino')?.dataset.ganadas === String(n), k + 1);
      else await p.waitForSelector(`[data-premio="${id}"]`);
      const g = await guardado();
      comprobar(g.hechas * 4 + g.prueba === i * 4 + k + 1, `tras la prueba ${k + 1} de «${id}» queda guardado ${JSON.stringify(g)}`);
    }
    await p.click('[aria-label="Seguir"]');
  };
  // Un lugar lejano no se abre, solo se explica.
  await p.click('[data-parada="torre"]');
  comprobar(!!(await p.$('.mapa-reino')), 'la torre aún no se abre');
  await entrar('jardin');
  // Con dos pruebas ganadas no se pasa de sitio, y al salir y volver se sigue por la tercera.
  await resolverReino('jardin', 0, { mal: true });
  await p.waitForSelector('.zona-reino[data-prueba="1"]');
  await p.click('[aria-label="Volver"]');
  comprobar((await guardado()).hechas === 0, 'una prueba no basta para pasar de sitio');
  await p.waitForSelector('.lugar-reino.toca .pruebas-reino[data-ganadas="1"]');
  await entrar('jardin');
  await jugarDesde(0, 'jardin', 1);
  await entrar('baile');
  await jugarDesde(1, 'baile');
  await entrar('picnic');
  await jugarDesde(2, 'picnic');
  comprobar(await p.$('.puente-reino.puesto'), 'el arcoíris hace de puente en el mapa');
  // Cerrar la app a medias: al volver sigue donde estaba.
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await abrirReino();
  await p.waitForSelector('.reino-inicio[data-hechas="3"] [data-joyas="2"]');
  await p.click('.nueva-reino'); // un toque suelto no borra nada
  await p.waitForTimeout(300);
  comprobar((await guardado()).hechas === 3, 'un toque en «nueva aventura» no debe borrar la partida');
  await p.click('.jugar-reino');
  await entrar('lago');
  await jugarDesde(3, 'lago');
  await entrar('torre');
  await jugarDesde(4, 'torre');
  await entrar('dragon');
  await jugarDesde(5, 'dragon');
  await p.click('.boton-mochila');
  comprobar((await p.$$('.objeto-reino:not(.falta)')).length === 5, 'la mochila lleva los 5 objetos');
  await p.waitForTimeout(700);
  await p.click('[data-parada="castillo"]');
  await p.waitForSelector('.de-fiesta');
  const fin = await guardado();
  comprobar(fin.hechas === 0 && fin.prueba === 0 && fin.aventuras === 1, `aventura terminada y otra limpia: ${JSON.stringify(fin)}`);
  // Su pegatina de aventura: sale en la fiesta y se queda en el álbum.
  await p.waitForSelector('.pegatina-aventura[data-pegatina="aventura-1"]', { timeout: 30000 });
  await captura('pegatina');
  await p.click('[aria-label="Otra aventura"]');
  comprobar((await p.$$('.coronas-reino .dib-reino')).length === 1, 'una corona por aventura terminada');
  // «Nueva aventura» manteniendo el dedo.
  await escribirEstado('reino', { hechas: 2, aventuras: 1 });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await abrirReino();
  await p.click('.nueva-reino', { delay: 1700 });
  await p.waitForSelector('.reino-inicio[data-hechas="0"]');
  comprobar((await guardado()).aventuras === 1, 'las coronas no se pierden');
  await p.click('[aria-label="Volver"]');
  await p.waitForSelector('.mesa-menu [data-juego-mesa="reino"]'); // se vuelve al menú de donde salió, en su pestaña
  await captura('menu');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  comprobar(!(await p.$('.mapa [aria-label*="Reino"]')), 'el Reino ya no está en el mapa');
  await p.click('[aria-label="Mi álbum"]');
  await p.click('.pestanas-album [data-pagina="aventuras"]');
  comprobar((await p.$$('.pegatina[data-pegatina]')).length === 1 && (await p.$$('.pegatina.vacia')).length === 11, 'una pegatina de aventura conseguida y once por conseguir');
  await captura('album-aventuras');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('Caperucita animada: se escucha, se para, se sale y se sigue por donde iba; se lee entera tocando ▶; al final, los dos juegos', async () => {
  const captura = async (nombre) => { if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `cuento-${nombre}.png`) }); };
  const guardado = () => p.evaluate(async () => { const { leerCuento, CUENTOS } = await import('./core/cuentos.js'); return leerCuento(CUENTOS[0]); });
  const entrar = async () => { await p.goto(`${URL_APP}?sw`); await p.click('.empezar'); await p.click('[aria-label="Jugamos en familia"]'); await tocarJuegoMesa('cuentos'); await p.click('[data-cuento="caperucita"]'); await p.waitForSelector('.cuento-inicio'); };
  const texto = () => p.$eval('.texto-cuento', (t) => t.textContent);
  const motor = (f, ...a) => p.evaluate(([n, x]) => document.querySelector('.pantalla.cuento').motor[n](...x), [f, a]);
  // La prueba completa llega aquí con el tiempo del día casi gastado (al acabar el cuento, la app se iría a dormir): día nuevo.
  await p.evaluate(async () => {
    const t = await import('./core/tiempo.js');
    await (await import('./core/db.js')).escribir('estado', { fecha: t.hoy(), segundos: 0, extraMinutos: 0 }, 'tiempo');
    await t.cargarTiempo();
  });
  await escribirEstado('cuentos', {});
  await entrar();
  await captura('portada');
  // La portada, entera y con su forma (nota de la familia: estirada en horizontal y recortada en vertical), y nada la tapa.
  const tapa = await p.evaluate(async () => {
    const i = document.querySelector('.tapa-cuento img'); await i.decode();
    const r = i.getBoundingClientRect(), cruza = [...document.querySelectorAll('.cuento-inicio button')].some((b) => { const x = b.getBoundingClientRect(); return x.left < r.right - 1 && x.right > r.left + 1 && x.top < r.bottom - 1 && x.bottom > r.top + 1; });
    return { forma: (r.width / r.height) / (i.naturalWidth / i.naturalHeight), dentro: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, cruza };
  });
  comprobar(Math.abs(tapa.forma - 1) < 0.01 && tapa.dentro && !tapa.cruza, `la portada se ve entera y sin estirar: ${JSON.stringify(tapa)}`);
  comprobar(!(await p.$('.juego-cuento')), 'los juegos del final salen al haberlo oído entero');
  // Escuchar: la voz va marcando las palabras y la pausa lo para de verdad.
  await p.click('[aria-label="Escuchar el cuento"]');
  await p.waitForSelector('.pantalla.cuento[data-escena="0"]', { timeout: 30000 });
  await p.waitForFunction(() => /Había una vez/.test(document.querySelector('.texto-cuento').textContent) && document.querySelector('.texto-cuento .ya'), null, { timeout: 20000 });
  await captura('escuchar');
  const sones = await p.evaluate(async () => { const { son } = document.querySelector('.pantalla.cuento').motor.e, n = await son.listo; for (const f of ['plop', 'brillo', 'rie', 'soplido', 'oink', 'chilla']) son[f](); son.nota(784); return n; });
  comprobar(sones > 40, `los sonidos grabados del cuento llegan y se pueden tocar: ${sones}`);
  await p.click('[aria-label="Pausa"]');
  const A = () => p.evaluate(() => document.querySelector('.pantalla.cuento').motor.e.A);
  const antes = await A();
  await p.waitForTimeout(500);
  comprobar((await A()) === antes, 'en pausa no avanza');
  await captura('pausa');
  await p.click('[aria-label="Seguir"]');
  await p.waitForFunction((x) => document.querySelector('.pantalla.cuento').motor.e.A > x, antes);
  await p.click('[aria-label="Pausa"]');
  await p.click('[aria-label="Salir del cuento"]');
  await p.waitForSelector('.cuento-inicio');
  // Se quedó en la escena 7: se sigue por ella, y se puede volver al principio.
  await escribirEstado('cuentos', { caperucita: { escena: 6, veces: 0, total: 15 } });
  await entrar();
  await p.waitForSelector('[aria-label="Seguir escuchando"]');
  await p.click('[aria-label="Seguir leyendo"]');
  await p.waitForSelector('.pantalla.cuento[data-escena="6"]', { timeout: 30000 });
  await p.click('[aria-label="Pausa"]');
  await p.click('[aria-label="Salir del cuento"]');
  await p.click('[aria-label="Desde el principio"]');
  await p.waitForSelector('.cuento-inicio[data-escena="0"]');
  // Leer: sin voz; cada frase espera a ▶ y cada palabra se puede tocar para oírla.
  await p.click('[aria-label="Leer el cuento"]');
  await p.waitForSelector('.sigue-cuento:not(.no)', { timeout: 30000 });
  await captura('leer');
  const primera = await texto();
  await p.waitForTimeout(1200);
  comprobar((await texto()) === primera, 'al leer, la frase no pasa sola');
  const pedida = p.waitForResponse((r) => r.url().endsWith('/audio/nina.mp3') || r.url().endsWith('/audio/ninya.mp3'));
  await p.click('.texto-cuento span:text-is("niña")');
  comprobar((await pedida).ok(), 'la palabra tocada se oye con la voz de la app');
  // El cuento entero, deprisa y sin tocar nada más que ▶: si ella no toca, el cuento la ayuda y sigue.
  await motor('prisa', 20);
  const vistas = new Set();
  const fin = Date.now() + 300000;
  while (Date.now() < fin) {
    const escena = await p.evaluate(() => { const c = document.querySelector('.pantalla.cuento'); if (!c) return null; c.querySelector('.sigue-cuento:not(.no)')?.click(); return c.dataset.escena ?? ''; });
    if (escena === null) break;
    if (escena) vistas.add(escena);
    await p.waitForTimeout(60);
  }
  comprobar(vistas.size === 15, `se ven las 15 escenas: ${[...vistas]}`);
  // Al acabarlo entero, su primera pegatina; al tocarla sigue, y se queda en el álbum.
  await p.waitForSelector('.pegatina-cuento[data-pegatina="cuento-caperucita-1"]');
  await captura('pegatina');
  await p.click('.pegatina-cuento');
  await p.waitForSelector('.cuento-inicio .juego-cuento');
  comprobar(JSON.stringify(await guardado()) === JSON.stringify({ escena: 0, veces: 1, vistas: [], total: 15 }), 'cuenta como leído una vez');
  await captura('final');
  // Ordenar: fallar no quita nada y al segundo fallo brilla la que toca.
  await p.click('[aria-label="Ordenar el cuento"]');
  for (const cuantas of [3, 4, 5]) {
    await p.waitForFunction((n) => document.querySelectorAll('.mini-cuento:not(.puesta)').length === n && document.querySelectorAll('.sitio-cuento').length === n, cuantas, { timeout: 15000 });
    const orden = (await p.$$eval('.mini-cuento', (l) => l.map((b) => Number(b.dataset.mini)))).sort((a, b) => a - b);
    if (cuantas === 3) {
      for (let k = 0; k < 2; k++) await p.click(`[data-mini="${orden[2]}"]`);
      await p.waitForSelector(`.pista-cuento[data-mini="${orden[0]}"]`);
    }
    if (cuantas === 5) await captura('ordenar');
    for (const n of orden) { await p.click(`[data-mini="${n}"]`); await p.waitForSelector(`.puesta[data-mini="${n}"]`, { state: 'attached' }); await p.waitForTimeout(500); }
  }
  await p.waitForSelector('.cuento-inicio', { timeout: 30000 });
  // ¿Quién lo dijo?
  await p.click('[aria-label="¿Quién lo dijo?"]');
  const quienes = await p.evaluate(async () => (await import('./core/cuentos.js')).CUENTOS[0].frases.map(([q]) => q));
  let ultima = null;
  for (let k = 0; k < 5; k++) {
    await p.waitForFunction((u) => { const c = document.querySelector('.caras-cuento'); return c?.dataset.frase && c.dataset.frase !== u && c.querySelector('.cara-cuento:not([disabled])'); }, ultima, { timeout: 20000 });
    ultima = await p.getAttribute('.caras-cuento', 'data-frase');
    comprobar(await p.$$eval('.cara-cuento', (l) => l.every((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })), 'las tres caras caben');
    if (k === 0) { await captura('quien'); const mal = await p.$$eval('.cara-cuento', (l, q) => l.map((b) => b.dataset.quien).find((x) => x !== q), quienes[ultima - 1]); await p.click(`[data-quien="${mal}"]`); }
    await p.click(`[data-quien="${quienes[ultima - 1]}"]`);
  }
  await p.waitForSelector('.cuento-inicio', { timeout: 30000 });
  await captura('portada-juegos');
  // De vuelta a la librería, con su estrella; y de ahí, al menú.
  await p.click('[aria-label="Volver"]');
  await p.waitForSelector('.cuentos-libreria [data-cuento="caperucita"] .leido-libro');
  comprobar(await p.$$eval('.libro-cuento', (l) => l.every((b) => { const r = b.getBoundingClientRect(); return b.querySelector('img') && r.width >= 200 && r.right <= innerWidth && r.bottom <= innerHeight; })), 'los libros se ven grandes y enteros');
  await captura('libreria');
  await p.click('[aria-label="Volver"]');
  await p.waitForSelector('.mesa-menu [data-juego-mesa="cuentos"]');
  await captura('menu');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('Los tres cerditos: sale en la librería, se cuenta entero ayudando si no toca, y se puede tocar', async () => {
  await escribirEstado('cuentos', {});
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.click('[aria-label="Jugamos en familia"]');
  await tocarJuegoMesa('cuentos');
  await p.click('[data-cuento="cerditos"]');
  await p.waitForSelector('.cuento-inicio');
  await p.click('[aria-label="Leer el cuento"]');
  await p.waitForSelector('.sigue-cuento:not(.no)', { timeout: 30000 });
  const motor = (f, ...a) => p.evaluate(([n, x]) => document.querySelector('.pantalla.cuento').motor[n](...x), [f, a]);
  await motor('prisa', 14);
  const vistas = new Set(), casas = new Set(), fin = Date.now() + 220000;
  while (Date.now() < fin) {
    // En cada vuelta pasa la frase y toca donde señala la mano (si está): así se prueban los toques de verdad y las ayudas.
    const [escena, mano, casa] = await p.evaluate(() => { const c = document.querySelector('.pantalla.cuento'); if (!c) return [null]; c.querySelector('.sigue-cuento:not(.no)')?.click(); const m = c.querySelector('.mano-cuento.si')?.getBoundingClientRect(); return [c.dataset.escena ?? '', m ? [m.x + m.width / 2, m.y + m.height / 2] : null, c.querySelector('.lamina-cuento')?.dataset.tres]; });
    if (escena === null) break;
    if (escena) vistas.add(escena); if (casa) casas.add(casa);
    if (mano && mano[0] > 0 && mano[1] > 0) await p.mouse.click(...mano);
    await p.waitForTimeout(60);
  }
  comprobar(vistas.size === 15, `se ven las 15 escenas: ${[...vistas]}`); comprobar(casas.size === 3, `las tres casas, en 3D: ${[...casas]}`);
  await p.click('.pegatina-cuento[data-pegatina="cuento-cerditos-1"]');
  await p.waitForSelector('.cuento-inicio .juego-cuento');
  // Nota de la familia (23 dic.): en la fiesta, al Mediano le faltaba el brazo. Su manga y su mano están en el dibujo.
  const brazo = await p.evaluate(async () => {
    const [x0, y0] = (await (await fetch('cuentos/cerditos/cajas-2.json')).json())['F-medA'], i = new Image(); i.src = 'cuentos/cerditos/F-medA.webp'; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    return [[560, 885], [527, 900]].map(([x, y]) => g.getImageData(x - x0, y - y0, 1, 1).data[3]);
  });
  comprobar(brazo.every((a) => a > 250), `el Mediano tiene su brazo derecho: ${brazo}`);
  await p.waitForFunction(() => [...document.querySelectorAll('.juego-cuento img')].every((i) => i.complete)); // con la máquina cargada llegan un poco después
  const dibujos = await p.$$eval('.juego-cuento img', (l) => l.map((i) => [i.getAttribute('src'), i.naturalWidth > 0]));
  comprobar(dibujos.length === 6 && dibujos.every(([s, bien]) => s.includes('cerditos') && bien), `los juegos llevan sus dibujos: ${JSON.stringify(dibujos)}`);
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'cerditos-final.png') });
  await p.click('.cuento-inicio [aria-label="Volver"]');
  await p.waitForSelector('.cuentos-libreria [data-cuento="cerditos"] .leido-libro');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'cerditos-libreria.png') });
  await p.click('.cuentos-libreria [aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

for (const [cual, titulo, escenas] of [['gato', 'El gato con botas', 15], ['hansel', 'Hansel y Gretel', 15]]) await paso(`${titulo}: sale en la librería, se cuenta entero ayudando si no toca, y se puede tocar`, async () => {
  await escribirEstado('cuentos', {});
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.click('[aria-label="Jugamos en familia"]');
  await tocarJuegoMesa('cuentos');
  await p.click(`[data-cuento="${cual}"]`);
  await p.waitForSelector('.cuento-inicio');
  await p.click('[aria-label="Leer el cuento"]');
  await p.waitForSelector('.sigue-cuento:not(.no)', { timeout: 30000 });
  const motor = (f, ...a) => p.evaluate(([n, x]) => document.querySelector('.pantalla.cuento').motor[n](...x), [f, a]);
  await motor('prisa', 14);
  const vistas = new Set(), fin = Date.now() + 240000;
  while (Date.now() < fin) {
    // En cada vuelta pasa la frase y toca donde señala la mano (si está): así se prueban los toques de verdad y las ayudas.
    const [escena, mano] = await p.evaluate(() => { const c = document.querySelector('.pantalla.cuento'); if (!c) return [null]; c.querySelector('.sigue-cuento:not(.no)')?.click(); const m = c.querySelector('.mano-cuento.si')?.getBoundingClientRect(); return [c.dataset.escena ?? '', m ? [m.x + m.width / 2, m.y + m.height / 2] : null]; });
    if (escena === null) break;
    if (escena) vistas.add(escena);
    if (mano && mano[0] > 0 && mano[1] > 0) await p.mouse.click(...mano);
    await p.waitForTimeout(60);
  }
  comprobar(vistas.size === escenas, `se ven las ${escenas} escenas: ${[...vistas]}`);
  await p.click(`.pegatina-cuento[data-pegatina="cuento-${cual}-1"]`);
  await p.waitForSelector('.cuento-inicio .juego-cuento');
  await p.waitForFunction(() => [...document.querySelectorAll('.juego-cuento img')].every((i) => i.complete)); // con la máquina cargada llegan un poco después
  const dibujos = await p.$$eval('.juego-cuento img', (l) => l.map((i) => [i.getAttribute('src'), i.naturalWidth > 0]));
  comprobar(dibujos.length === 6 && dibujos.every(([s, bien]) => s.includes(cual) && bien), `los juegos llevan sus dibujos: ${JSON.stringify(dibujos)}`);
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `${cual}-final.png`) });
  await p.click('.cuento-inicio [aria-label="Volver"]');
  await p.waitForSelector(`.cuentos-libreria [data-cuento="${cual}"] .leido-libro`);
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `${cual}-libreria.png`) });
  await p.click('.cuentos-libreria [aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('elegir página de un cuento: todas a la vista, se abre la que toca, saltar no regala la pegatina y las del álbum salen de los cuentos acabados', async () => {
  const captura = async (nombre) => { if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `cuento-${nombre}.png`) }); };
  const deprisa = async (hasta) => {
    for (const fin = Date.now() + 60000; Date.now() < fin && !(await p.$(hasta));) {
      await p.evaluate(() => { document.querySelector('.pantalla.cuento')?.motor?.prisa(14); document.querySelector('.sigue-cuento:not(.no)')?.click(); });
      await p.waitForTimeout(80);
    }
    await p.waitForSelector(hasta);
  };
  await escribirEstado('cuentos', {});
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.click('[aria-label="Jugamos en familia"]');
  await tocarJuegoMesa('cuentos');
  await p.click('[data-cuento="caperucita"]');
  await p.click('[aria-label="Elegir página"]');
  await p.waitForFunction(() => { const l = [...document.querySelectorAll('.pagina-cuento img')]; return l.length === 15 && l.every((i) => i.complete && i.naturalWidth); });
  await captura('paginas');
  const mal = await p.$$eval('.pagina-cuento', (l) => l.filter((b) => { const r = b.getBoundingClientRect(); return r.width < 100 || r.height < 64 || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight; }).length);
  comprobar(mal === 0, 'las 15 páginas caben enteras y se tocan bien');
  // La última, leyendo: al acabar no hay pegatina (no lo ha visto entero) y brillan las que le quedan.
  await p.click('.elige-modo.leer');
  comprobar(await p.getAttribute('.elige-modo.leer', 'aria-pressed') === 'true' && await p.getAttribute('.elige-modo.escuchar', 'aria-pressed') === 'false', 'se ve si va a escuchar o a leer');
  await p.click('.pagina-cuento[data-pagina="14"]');
  await p.waitForSelector('.pantalla.cuento.leyendo[data-escena="14"]', { timeout: 30000 });
  await deprisa('.cuento-paginas');
  comprobar(await p.$$eval('.pagina-cuento.pista-cuento', (l) => l.length) === 14 && await p.$('.pagina-cuento[data-pagina="14"] .vista-pagina'), 'brillan las catorce que faltan y la vista lleva su marca');
  await captura('paginas-faltan');
  // Con todas vistas menos una, contar esa (la que sea) acaba el cuento: sigue hasta el final y le dan la pegatina.
  await escribirEstado('cuentos', { caperucita: { escena: 14, veces: 1, vistas: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], total: 15 } });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.click('[aria-label="Jugamos en familia"]');
  await tocarJuegoMesa('cuentos');
  await p.click('[data-cuento="caperucita"]');
  await p.click('[aria-label="Seguir escuchando"]');
  await p.waitForSelector('.pantalla.cuento[data-escena="14"]', { timeout: 30000 });
  await deprisa('.pegatina-cuento[data-pegatina="cuento-caperucita-2"]');
  await p.waitForTimeout(2500);
  comprobar(await p.$('.pegatina-cuento'), 'la pegatina se queda un rato aunque la voz no suene');
  await p.click('.pegatina-cuento');
  await p.waitForSelector('.juego-cuento');
  await p.click('[aria-label="Volver"]');
  await p.click('.cuentos-libreria [aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
  await p.click('[aria-label="Mi álbum"]');
  await p.click('.pestanas-album [data-pagina="cuentos"]');
  comprobar(await p.$$eval('.hoja-album .pegatina', (l) => [l.length, l.filter((b) => b.dataset.pegatina).length].join()) === `${PAGINA_CUENTOS.pegatinas.length},2`, 'dos pegatinas ganadas de todas las de los cuentos');
  await p.click('.pegatina[data-pegatina="cuento-caperucita-2"]');
  await p.waitForSelector('.ampliado-marco img');
  await p.waitForTimeout(400);
  await captura('album');
  await p.click('.ampliado-marco');
  await p.click('.pantalla.album [aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('la voz de la familia en los cuentos: se sube por su número, suena en el cuento y se puede quitar', async () => {
  const wav = Buffer.alloc(44 + 16000);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + 16000, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(16000, 40);
  for (let k = 2000; k < 6000; k++) wav.writeInt16LE(Math.round(3000 * Math.sin(k / 4)), 44 + k * 2);
  await entrarFamilia('sonido');
  const [selector] = await Promise.all([p.waitForEvent('filechooser'), p.click('text=Añadir grabaciones')]);
  await selector.setFiles([{ name: 'frase 01.wav', mimeType: 'audio/wav', buffer: wav }, { name: 'sin numero.wav', mimeType: 'audio/wav', buffer: wav }]);
  await p.waitForSelector('[data-voz-cuento="1"][data-propia="1"]', { state: 'attached' });
  comprobar(/Guardada 1 .*sin numero/.test(await p.textContent('.tarjeta:has([data-subir-voces]) [role="status"]')), 'dice cuál no ha podido usar');
  if (process.env.CAPTURAS) { await p.click('text=Las frases y sus números'); await p.locator('[data-voz-cuento="1"]').scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(process.env.CAPTURAS, 'cuento-voces.png') }); await p.click('text=Las frases y sus números'); }
  // Cada cuento, con sus grabaciones: al cambiar de cuento, las suyas.
  await p.click('[data-voces-de="cerditos"]');
  await p.waitForFunction(() => /^0 de 97/.test([...document.querySelectorAll('.tarjeta:has([data-subir-voces]) p span')].at(-1).textContent) && document.querySelectorAll('[data-voz-cuento]').length === 97);
  comprobar(!(await p.$('[data-voz-cuento="1"][data-propia="1"]')), 'la grabación de Caperucita no pasa a Los tres cerditos');
  // En el cuento, la frase 1 dura lo que su grabación sin los silencios (medio segundo), no los ocho de la app.
  await escribirEstado('cuentos', {});
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.click('[aria-label="Jugamos en familia"]');
  await tocarJuegoMesa('cuentos');
  await p.click('[data-cuento="caperucita"]');
  await p.click('[aria-label="Escuchar el cuento"]');
  await p.waitForFunction(() => /su mamá la llamó/.test(document.querySelector('.texto-cuento')?.textContent || ''), null, { timeout: 25000 });
  const s = await p.evaluate(() => document.querySelector('.pantalla.cuento').motor.e.A);
  comprobar(s < 6, `la segunda frase llega enseguida: ${s.toFixed(1)} s`);
  await p.click('[aria-label="Pausa"]');
  await p.click('[aria-label="Salir del cuento"]');
  await p.click('.cuento-inicio [aria-label="Volver"]');
  await p.click('.cuentos-libreria [aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await entrarFamilia('sonido');
  await p.click('text=Las frases y sus números');
  await p.click('[aria-label="Quitar vuestra frase 1"]');
  await p.waitForSelector('[data-voz-cuento="1"][data-propia="0"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('soplar de verdad: se enciende en Familia, que pide el permiso y suelta el micrófono; sin permiso, se queda apagado', async () => {
  await p.goto(`${URL_APP}?sw`);
  await p.evaluate(() => { window.sueltas = 0; window.permiso = false; Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => { if (!window.permiso) throw new DOMException('no', 'NotAllowedError'); return { getTracks: () => [{ stop: () => { window.sueltas++; } }] }; } } }); });
  await p.click('.empezar');
  await entrarFamilia('sonido');
  const guardado = () => p.evaluate(async () => (await import('./core/ajustes.js')).ajustes().soplarDeVerdad);
  comprobar(await guardado() === false && !(await p.isChecked('[data-soplar]')), 'de entrada, apagado');
  await p.click('[data-soplar]');
  await p.waitForFunction(() => /no ha dado permiso/.test(document.querySelector('.pantalla').textContent));
  comprobar(!(await p.isChecked('[data-soplar]')) && await guardado() === false, 'sin permiso no se enciende');
  await p.evaluate(() => { window.permiso = true; });
  await p.click('[data-soplar]');
  await p.waitForFunction(async () => window.sueltas === 1);
  await p.waitForTimeout(150);
  comprobar(await p.isChecked('[data-soplar]') && await guardado() === true, 'con permiso, encendido');
  await p.click('[data-soplar]');
  await p.waitForTimeout(150);
  comprobar(await guardado() === false, 'y se apaga');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('cuentos descargados: Familia dice lo que ocupan y borra uno sin tocar por dónde iba ni sus pegatinas', async () => {
  await escribirEstado('cuentos', { cerditos: { escena: 4, veces: 1, vistas: [0, 1, 2, 3] } });
  await p.goto(`${URL_APP}?sw`);
  await p.evaluate(async () => { for (const f of ['caperucita/cajas-2.json', 'caperucita/tapa.webp', 'cerditos/cajas-2.json', 'cerditos/1-fondo.webp', 'cerditos/peg-1.webp']) await (await fetch(`cuentos/${f}`)).arrayBuffer(); });
  await p.click('.empezar');
  await entrarFamilia('copias');
  await p.waitForSelector('[data-descarga="cerditos"]');
  await p.locator('[data-descarga="cerditos"]').scrollIntoViewIfNeeded();
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'cuentos-descargados.png') });
  comprobar(await p.$eval('[data-descarga="cerditos"] button', (b) => b.getBoundingClientRect().height >= 44), 'botón cómodo');
  await p.click('[aria-label="Borrar la descarga de Los tres cerditos"]');
  await p.waitForSelector('[data-descarga="cerditos"]', { state: 'detached' });
  comprobar(await p.$('[data-descarga="caperucita"]'), 'el otro cuento sigue descargado');
  const queda = await p.evaluate(async () => { const c = await caches.open((await caches.keys()).find((n) => n.startsWith('estrellitas-cuentos'))); return (await c.keys()).map((r) => r.url).filter((u) => u.includes('/cerditos/')).map((u) => u.split('/').pop()); });
  comprobar(queda.includes('peg-1.webp') && queda.every((f) => /^(tapa|peg-)/.test(f)), `solo quedan la portada y las pegatinas: ${queda}`);
  comprobar((await p.evaluate(async () => (await import('./core/db.js')).leer('estado', 'cuentos'))).cerditos.escena === 4, 'sigue por donde iba');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.mapa');
});

await paso('librería con muchos cuentos: seis por página, el que está a medias va primero y se pasa con las flechas', async () => {
  const pinta = () => p.evaluate(async () => {
    const { pantallaLibreria } = await import('./ui/cuentos/libreria.js'), { CUENTOS } = await import('./core/cuentos.js');
    const muchos = Array.from({ length: 8 }, (_, i) => ({ ...CUENTOS[i % CUENTOS.length], nombre: `Cuento ${i + 1}`, id: CUENTOS[i % CUENTOS.length].id }));
    await pantallaLibreria(document.querySelector('.pantalla').parentNode, { volver() {}, abrir() {}, cuentos: muchos });
    await Promise.all([...document.querySelectorAll('.libro-cuento img')].map((i) => i.decode().catch(() => {})));
  });
  await escribirEstado('cuentos', { gato: { escena: 3, veces: 0 } });
  const antes = p.viewportSize();
  for (const [ancho, alto] of [[1333, 776], [800, 1280]]) {
    await p.setViewportSize({ width: ancho, height: alto });
    await pinta();
    const dentro = () => p.$$eval('.libro-cuento', (l) => l.filter((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && r.width >= 130; }).length);
    comprobar(await dentro() === 6, `se ven seis enteros a ${ancho}×${alto}: ${await dentro()}`);
    comprobar(await p.$eval('.libro-cuento', (b) => b.dataset.cuento === 'gato' && !!b.querySelector('.marca-libro')), 'el que está a medias, primero');
    if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `libreria-muchos-${ancho}.png`) });
    comprobar(!(await p.isVisible('[aria-label="Cuentos anteriores"]')), 'al principio no hay nada antes');
    await p.click('[aria-label="Más cuentos"]');
    await p.waitForSelector('[aria-label="Más cuentos"]', { state: 'hidden' });
    comprobar(await p.$$eval('.libro-cuento', (l) => { const r = l.at(-1).getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }), 'se llega al último');
    await p.click('[aria-label="Cuentos anteriores"]');
    await p.waitForSelector('[aria-label="Cuentos anteriores"]', { state: 'hidden' });
  }
  await p.setViewportSize(antes);
  await escribirEstado('cuentos', {});
  await p.goto(URL_APP);
  await p.click('.empezar');
  await p.waitForSelector('.mapa');
});

await paso('si un archivo no llega al arrancar, la app se vuelve a abrir sola (una vez) en lugar de quedarse en blanco', async () => {
  const otro = await navegador.newContext({ serviceWorkers: 'block' });
  try {
    const q = await otro.newPage();
    let cortes = 0;
    await q.route('**/core/db.js', (r) => (cortes++ ? r.continue() : r.abort()));
    await q.goto(URL_APP);
    await q.waitForSelector('.empezar', { timeout: 10000 });
    comprobar(cortes === 2, `debió pedirlo otra vez (peticiones: ${cortes})`);
    // Si sigue sin llegar, no se queda recargando en bucle.
    await q.unroute('**/core/db.js');
    let veces = 0;
    await q.route('**/core/db.js', (r) => { veces++; return r.abort(); });
    await q.goto(URL_APP);
    await q.waitForTimeout(1500);
    comprobar(veces <= 2, `recarga en bucle: ${veces} veces`);
  } finally {
    await otro.close();
  }
});

await paso('los fondos que sube la familia se guardan enteros (no solo el cuadrado del centro)', async () => {
  await entrarFamilia('imagenes');
  await p.click('text=Abrir mis imágenes');
  await p.waitForSelector('.anadir-poses');
  const buffer = Buffer.from(await p.evaluate(async () => {
    const c = Object.assign(document.createElement('canvas'), { width: 1280, height: 853 });
    c.getContext('2d').fillStyle = '#8ad';
    c.getContext('2d').fillRect(0, 0, 1280, 853);
    return c.toDataURL('image/png').split(',')[1];
  }), 'base64');
  const [varias] = await Promise.all([p.waitForEvent('filechooser'), p.click('.anadir-poses')]);
  await varias.setFiles([{ name: 'fondo-reino-mapa.png', mimeType: 'image/png', buffer }]);
  const leerFondo = () => p.evaluate(async () => {
    const r = await (await import('./core/db.js')).leer('imagenes', 'yo/fondo-reino-mapa');
    if (!r) return null;
    const b = await createImageBitmap(r.blob);
    return [b.width, b.height];
  });
  let medidas = null;
  for (let k = 0; k < 40 && !medidas; k++) { await p.waitForTimeout(100); medidas = await leerFondo(); }
  comprobar(medidas?.join() === '1280,853', `fondo guardado a ${medidas}`);
  await p.evaluate(async () => (await import('./core/imagenes.js')).borrarImagen('yo/fondo-reino-mapa'));
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
});

await paso('límite diario: al acabarse el tiempo «se van a dormir» y un adulto puede dar más', async () => {
  const d = new Date();
  const fecha = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await escribirEstado('tiempo', { fecha, segundos: 24 * 3600, extraMinutos: 0 });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.dormir');
  // Nota de la familia: con cualquier look puesto sale ella en pijama (imagen «duerme»), no el avatar.
  comprobar(!!(await p.$('.avatar-grande.dormido')) && !(await p.$('.nina-duerme')), 'sin la imagen «duerme» se ve su avatar');
  const enPijama = await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    const { pantallaDormir } = await import('./ui/dormir.js');
    const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
    c.getContext('2d').fillRect(8, 8, 48, 48);
    await im.guardarImagen(im.claveYo('duerme'), await new Promise((r) => c.toBlob(r, 'image/webp')));
    const caja = document.createElement('div');
    pantallaDormir(caja, { comun: { dormir: '' }, avatar: { look: 'look-hada', mascota: 'masc-ninguna', compania: 'compa-ninguno' }, abrirFamilia() {} });
    const bien = !!caja.querySelector('.nina-duerme') && !caja.querySelector('.avatar-grande');
    await im.borrarImagen(im.claveYo('duerme'));
    return bien;
  });
  comprobar(enPijama, 'con otro look puesto, a dormir va en pijama');
  comprobar(!(await p.$('.baldosa')), 'con el tiempo agotado no debería poder jugar');
  // Sin límite (así viene) Jugamos en familia sigue abierta, también los cuentos; el taller, limitado, no.
  const puertas = () => p.$$eval('.puertas-dormir button', (l) => l.map((b) => b.getAttribute('aria-label')).join());
  comprobar((await puertas()) === 'Jugamos en familia', `puertas al dormir: ${await puertas()}`);
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'dormir-puertas.png') });
  await p.click('.puertas-dormir [aria-label="Jugamos en familia"]');
  await tocarJuegoMesa('cuentos');
  await p.waitForSelector('.cuentos-libreria');
  await p.click('[aria-label="Volver"]');
  await p.click('.mesa-menu [aria-label="Inicio"]');
  await p.waitForSelector('.dormir');
  // Al revés: la familia con límite y el taller sin él.
  await entrarFamilia('tiempo');
  await p.selectOption('label:has-text("Jugamos en familia") select', 'si');
  await p.selectOption('label:has-text("Taller") select', 'no');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'familia-tiempo.png') });
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.dormir');
  comprobar((await puertas()) === 'Taller', `puertas al dormir: ${await puertas()}`);
  await p.click('.puertas-dormir [aria-label="Taller"]');
  await p.waitForSelector('.pantalla.taller');
  await p.click('[aria-label="Inicio"], [aria-label="Volver"]');
  await p.waitForSelector('.dormir');
  await p.evaluate(async () => (await import('./core/ajustes.js')).guardarAjustes({ limiteFamilia: false, limiteTaller: true }));
  await entrarFamilia('tiempo');
  // Quitar el límite (más rápido que sumar minutos a un día entero) y volver.
  await p.selectOption('label:has-text("Límite al día") select', '0');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.baldosa');
});

await paso('números grandes con marcos de diez', async () => {
  const marcos = await p.evaluate(async () => {
    const { crearVisual } = await import('./ui/visual.js');
    const v = crearVisual({ tipo: 'cantidad', valor: 14, emoji: '🍎' });
    return [v.querySelectorAll('.marco-diez').length, v.querySelectorAll('.marco-diez > span:not(.hueco-vacio)').length];
  });
  comprobar(marcos[0] === 2 && marcos[1] === 14, `marcos ${marcos}`);
});

await paso('imágenes propias del tema (lo que cae, decorados, personaje de visita): en el mapa, del tamaño de su hueco y sin cortarse', async () => {
  // Nota del modo prueba (versión 76c84342): sin entrar antes en Familia, salían a su tamaño real (copos enormes y personaje cortado).
  await p.evaluate(async () => {
    const { temaActual } = await import('./core/temporadas.js');
    const im = await import('./core/imagenes.js');
    const blob = await (await fetch('icons/icono-512.png')).blob();
    for (const hueco of ['ambiente', 'visita', 'deco-0']) await im.guardarImagen(im.claveTema(temaActual(), hueco), blob);
  });
  await p.emulateMedia({ reducedMotion: 'no-preference' }); // lo que cae solo se ve con animaciones
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.inicio .visita-tema .img-tema');
  await p.waitForTimeout(300);
  const medidas = await p.evaluate(() => {
    const grande = (sel) => [...document.querySelectorAll(sel)].map((img) => {
      const r = img.getBoundingClientRect();
      const h = img.parentElement.getBoundingClientRect();
      return Math.round(Math.max(r.width - h.width, r.height - h.height));
    });
    const v = document.querySelector('.visita-tema').getBoundingClientRect();
    return { ambiente: grande('#ambiente .img-tema'), visita: grande('.visita-tema .img-tema'), deco: grande('.decorado:not(.visita-tema) .img-tema'),
      visitaDentro: v.bottom <= innerHeight + 1 && v.right <= innerWidth + 1 };
  });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.evaluate(async () => {
    const { temaActual } = await import('./core/temporadas.js');
    const im = await import('./core/imagenes.js');
    for (const hueco of ['ambiente', 'visita', 'deco-0']) await im.borrarImagen(im.claveTema(temaActual(), hueco));
  });
  comprobar(medidas.ambiente.length > 0 && [...medidas.ambiente, ...medidas.visita, ...medidas.deco].every((d) => d <= 1),
    `cada imagen debe caber en su hueco: ${JSON.stringify(medidas)}`);
  comprobar(medidas.visitaDentro, 'el personaje de visita debe verse entero');
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.inicio');
});

await paso('ella de temporada: la imagen tema-<tema> sale en la portada y junto a Estrellita en el mapa', async () => {
  await p.evaluate(async () => {
    const { temaActual } = await import('./core/temporadas.js');
    const im = await import('./core/imagenes.js');
    await im.guardarImagen(im.claveYo(`tema-${temaActual()}`), await (await fetch('icons/icono-512.png')).blob());
  });
  await p.goto(`${URL_APP}?sw`);
  await p.waitForSelector('.bienvenida .yo-bienvenida image');
  await p.click('.empezar');
  await p.waitForSelector('.inicio .visita-tema .img-tema');
  await p.evaluate(async () => {
    const { temaActual } = await import('./core/temporadas.js');
    const im = await import('./core/imagenes.js');
    await im.borrarImagen(im.claveYo(`tema-${temaActual()}`));
  });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.inicio');
});

await paso('Estrellita con imágenes de la familia: se ven en lugar del dibujo, cambian de estado y sin ellas vuelve el dibujo', async () => {
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    await im.guardarImagen(im.claveYo('estrella-idle'), await (await fetch('icons/icono-512.png')).blob());
    await im.guardarImagen(im.claveYo('estrella-feliz'), await (await fetch('icons/icono-192.png')).blob());
  });
  await p.goto(`${URL_APP}?sw`);
  await p.waitForSelector('.empezar .mascota.con-imagen .m-img');
  const antes = await p.getAttribute('.empezar .mascota .m-img', 'src');
  await p.evaluate(async () => { const m = await import('./ui/mascota.js'); m.alegrar(document.querySelector('.empezar .mascota')); });
  await p.waitForFunction((a) => document.querySelector('.empezar .mascota .m-img').getAttribute('src') !== a, antes);
  comprobar(await p.$('.empezar .mascota.feliz'), 'Estrellita no pasó a feliz');
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    await im.borrarImagen(im.claveYo('estrella-idle'));
    await im.borrarImagen(im.claveYo('estrella-feliz'));
  });
  await p.goto(`${URL_APP}?sw`);
  await p.waitForSelector('.empezar .mascota svg');
  await p.click('.empezar');
  await p.waitForSelector('.inicio');
});

await paso('islas del mapa con imágenes de la familia: sustituyen al círculo y siguen siendo el mismo botón', async () => {
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    await im.guardarImagen(im.claveYo('isla-vocales'), await (await fetch('icons/icono-192.png')).blob());
    await im.guardarImagen(im.claveYo('isla-repaso'), await (await fetch('icons/icono-192.png')).blob());
  });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.inicio .lugar .isla-img');
  comprobar(await p.$('.lugar[aria-label="Repaso inteligente"] .isla.con-imagen'), 'el repaso no usa su isla');
  comprobar(await p.$('.lugar .isla:not(.con-imagen)'), 'las islas sin imagen deben seguir con su círculo');
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    await im.borrarImagen(im.claveYo('isla-vocales'));
    await im.borrarImagen(im.claveYo('isla-repaso'));
  });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.inicio .lugar');
  comprobar(!(await p.$('.lugar .isla-img')), 'sin imágenes debe volver el círculo de la app');
});

await paso('fondos y dorso de las cartas de la familia: Jugamos en familia, álbum y taller los usan, y sin ellos todo sigue igual', async () => {
  const ids = ['fondo-mesa', 'fondo-album', 'fondo-taller', 'carta-dorso'];
  const abrir = async () => { await p.goto(`${URL_APP}?sw`); await p.click('.empezar'); await p.waitForSelector('.inicio .lugar'); };
  const seVe = () => p.evaluate(() => document.body.style.backgroundImage.includes('blob:') && getComputedStyle(document.querySelector('.pantalla')).backgroundImage === 'none');
  await p.evaluate(async (l) => {
    const im = await import('./core/imagenes.js');
    for (const id of l) await im.guardarImagen(im.claveYo(id), await (await fetch('icons/icono-192.png')).blob());
  }, ids);
  for (const con of [true, false]) {
    if (!con) await p.evaluate(async (l) => { const im = await import('./core/imagenes.js'); for (const id of l) await im.borrarImagen(im.claveYo(id)); }, ids);
    await abrir();
    for (const [boton, pantalla] of [['Mi álbum', '.album'], ['Taller de pintar y construir', '.taller'], ['Jugamos en familia', '.mesa-menu']]) {
      await p.click(`[aria-label="${boton}"]`);
      await p.waitForSelector(`.pantalla${pantalla}`);
      comprobar((await seVe()) === con, `${boton}: ${con ? 'no se ve el fondo de la familia' : 'queda un fondo que ya no está'}`);
      if (pantalla !== '.mesa-menu') { await p.click('[aria-label="Inicio"]'); await p.waitForSelector('.inicio .lugar'); }
    }
    await abrirMesa('memoria-turnos', [YO, PERSONA]);
    comprobar(!!(await p.$('.dorso-imagen')) === con, `dorso de las cartas ${con ? 'con' : 'sin'} imagen`);
    await volverAlMenuMesa();
  }
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
});

await paso('Familia: la dificultad del Reino se elige y se recuerda, y en Mis imágenes salen primero los dibujos que faltan', async () => {
  await entrarFamilia('ajustes');
  await p.selectOption('[data-reino]', 'suave');
  await p.waitForTimeout(300); // se guarda al elegir
  comprobar(await p.evaluate(async () => (await (await import('./core/db.js')).leer('estado', 'ajustes'))?.dificultadReino === 'suave'), 'el ajuste no se guarda');
  comprobar(await p.evaluate(async () => (await import('./core/ajustes.js')).ajustes().dificultadReino === 'suave'), 'el ajuste no llega a la app');
  await p.selectOption('[data-reino]', 'normal');
  await p.evaluate(async () => { const im = await import('./core/imagenes.js'); await im.guardarImagen(im.claveDibujo('🐧'), await (await fetch('icons/icono-192.png')).blob()); });
  await pestana('imagenes');
  await p.click('text=Abrir mis imágenes');
  await p.click('#seccion-dibujos summary');
  await p.waitForSelector('.grupo-dibujos[data-grupo="hechos"]');
  const r = await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    const l = [...document.querySelectorAll('.grupo-dibujos, [data-dibujo]')];
    const corte = l.findIndex((x) => x.dataset.grupo === 'hechos');
    const tiene = (x) => !!im.urlImagen(x.dataset.dibujo);
    return { primero: l[0].dataset.grupo, faltan: l.slice(1, corte).filter(tiene).length, hechos: l.slice(corte + 1).filter((x) => !tiene(x)).length, total: l.length, archivos: document.querySelector('#seccion-dibujos').textContent.match(/dibujo-(pie|mochila)/g) };
  });
  comprobar(r.primero === 'faltan' && !r.faltan && !r.hechos && r.total > 200, `orden de los dibujos: ${JSON.stringify(r)}`);
  comprobar(new Set(r.archivos).size === 2, `debe decir cómo se llaman los archivos del pie y la mochila: ${r.archivos}`);
  await p.evaluate(async () => { const im = await import('./core/imagenes.js'); await im.borrarImagen(im.claveDibujo('🐧')); });
  await p.click('[aria-label="Volver"]');
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
});

await paso('fondo ilustrado de la familia: sustituye al degradado al abrir su asignatura y se quita sin dejar restos', async () => {
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    await im.guardarImagen(im.claveYo('fondo-vocales'), await (await fetch('icons/icono-512.png')).blob());
  });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.inicio .lugar');
  await p.click('[aria-label="Vocales"]');
  await p.waitForSelector('.baldosa.juego, .juegos, .baldosa');
  await p.waitForFunction(() => document.body.dataset.fondo === 'vocales' && document.body.style.backgroundImage.includes('blob:'));
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    await im.borrarImagen(im.claveYo('fondo-vocales'));
  });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.inicio .lugar');
  await p.click('[aria-label="Vocales"]');
  await p.waitForFunction(() => document.body.dataset.fondo === 'vocales' && !document.body.style.backgroundImage.includes('blob:'));
  await p.click('[aria-label="Inicio"]');
  await p.waitForSelector('.inicio');
});

await paso('pegatinas y trofeos ilustrados de la familia: el álbum los usa y sin ellos vuelve al emoji', async () => {
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    const blob = await (await fetch('icons/icono-192.png')).blob();
    for (const id of ['peg-gato', 'peg-unicornio', 'trofeo-medalla', 'trofeo-copa', 'regalo-cerrado', 'adivina-p1']) await im.guardarImagen(im.claveYo(id), blob);
    await im.cargarImagenes();
    window.__urls = ['peg-gato', 'trofeo-copa', 'adivina-p1'].map((i) => !!im.urlPremio(i));
  });
  if (!(await p.evaluate(() => window.__urls.every(Boolean)))) throw new Error('urlPremio no devuelve las imágenes subidas');
  await p.evaluate(async () => {
    const im = await import('./core/imagenes.js');
    for (const id of ['peg-gato', 'peg-unicornio', 'trofeo-medalla', 'trofeo-copa', 'regalo-cerrado', 'adivina-p1']) await im.borrarImagen(im.claveYo(id));
  });
});

await paso('ilustraciones y mascota: los emojis se dibujan con imágenes y Estrellita aparece', async () => {
  await p.setViewportSize({ width: 1180, height: 820 });
  await p.reload();
  await p.waitForSelector('.empezar .mascota');
  await p.click('.empezar');
  await p.waitForSelector('.baldosa');
  await p.waitForSelector('.rincon-mascota .mascota');
  await p.waitForFunction(() => document.querySelectorAll('img.emoji-img').length > 0);
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const imgs = [...document.querySelectorAll('img.emoji-img')];
    return { total: imgs.length, rotas: imgs.filter((i) => i.complete && i.naturalWidth === 0).length };
  });
  comprobar(r.total > 0 && r.rotas === 0, `ilustraciones: ${JSON.stringify(r)}`);
});

await paso('arranque ligero: todo el contenido en una sola descarga y la lista compacta de grabaciones se lee bien', async () => {
  const r = await p.evaluate(async () => {
    const nombres = performance.getEntriesByType('resource').map((e) => new URL(e.name).pathname);
    const { hayGrabacion } = await import('./core/audio.js');
    return {
      sueltos: nombres.filter((n) => /\/content\/.+\.json$/.test(n) && !n.endsWith('/todo.json')),
      paquete: nombres.some((n) => n.endsWith('/content/todo.json')),
      conVoz: await hayGrabacion('abeja'),
      sinVoz: await hayGrabacion('esta-frase-no-existe'),
    };
  });
  comprobar(r.paquete && r.sueltos.length === 0, `el contenido debería llegar solo en content/todo.json (sueltos: ${r.sueltos.join(', ')})`);
  comprobar(r.conVoz === true && r.sueltos.length === 0 && r.sinVoz === false, `la lista de grabaciones debería leerse bien (${JSON.stringify(r)})`);
});

await paso('instalación ligera: la voz se guarda después, en su propia caché (no se vuelve a bajar en cada versión)', async () => {
  await p.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 10000 });
  const cuenta = () => p.evaluate(async () => {
    const r = {};
    for (const c of await caches.keys()) r[c] = (await (await caches.open(c)).keys()).filter((x) => x.url.endsWith('.mp3')).length;
    return r;
  });
  // (waitForFunction no espera a una condición asíncrona: daría por buena la promesa; por eso se pregunta en bucle.)
  let c = {};
  for (const fin = Date.now() + 30000; Date.now() < fin && !((c['estrellitas-voz-1'] || 0) >= 20); await p.waitForTimeout(500)) c = await cuenta();
  comprobar((c['estrellitas-voz-1'] || 0) >= 20, `las grabaciones deberían ir guardándose en estrellitas-voz-1 (${JSON.stringify(c)})`);
  const version = Object.keys(c).find((k) => k.startsWith('estrellitas-') && !k.startsWith('estrellitas-voz-'));
  comprobar(version && c[version] === 0, `la caché de la versión no debería llevar grabaciones (${JSON.stringify(c)})`);
});

await paso('funciona sin conexión (service worker)', async () => {
  await p.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 10000 });
  const erroresAntes = errores.length;
  await contexto.setOffline(true);
  await p.reload();
  await p.click('.empezar');
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  await p.waitForSelector('.elegir-juego');
  await p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0');
  await p.waitForSelector('.opcion');
  await contexto.setOffline(false);
  // Sin conexión, alguna ilustración que aún se guardaba en segundo plano (DIFERIDOS) puede no estar: no es un fallo (en la CI, más lenta, salía a veces).
  for (let i = errores.length - 1; i >= erroresAntes; i--) if (/Failed to load resource/.test(errores[i])) errores.splice(i, 1);
});

// Opcional: IMAGENES_REALES=<carpeta con las imágenes de Gemini> sube todas las de la carpeta como lo hace la familia y recorre las pantallas
// donde se ven (álbum, tableros, taller, juegos), comprobando que ninguna imagen sale rota ni se sale de la pantalla. Con CAPTURAS guarda cada vista.
if (process.env.IMAGENES_REALES) await paso('imágenes reales: subirlas y recorrer las pantallas donde se ven', async () => {
  const { readdirSync } = await import('node:fs');
  const carpeta = process.env.IMAGENES_REALES;
  const archivos = readdirSync(carpeta).filter((f) => /\.(webp|png|jpe?g)$/i.test(f));
  const vista = async (nombre) => {
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({
      rotas: [...document.images].filter((i) => i.src && i.complete && i.naturalWidth === 0).map((i) => i.src.slice(-40)),
      ancho: document.documentElement.scrollWidth > window.innerWidth + 1,
    }));
    comprobar(r.rotas.length === 0, `${nombre}: imágenes rotas (${r.rotas.join(', ')})`);
    comprobar(!r.ancho, `${nombre}: la página se sale por los lados`);
    if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, `real-${nombre.replace(/[^a-z0-9]+/gi, '-')}.png`) });
  };
  await p.setViewportSize({ width: 1333, height: 800 });
  for (let k = 0; k < 8 && !(await p.isVisible('[aria-label="Familia (adultos)"]')); k++) await p.click('[aria-label="Inicio"]').catch(() => {});
  await entrarFamilia('imagenes');
  await p.click('text=Abrir mis imágenes');
  const [varias] = await Promise.all([p.waitForEvent('filechooser'), p.click('.anadir-varias')]);
  await varias.setFiles(archivos.map((f) => path.join(carpeta, f)));
  await p.waitForSelector('.informe-fotos:not(:empty)', { timeout: 120000 });
  const informe = await p.textContent('.informe-fotos');
  console.log('   informe:', informe.slice(0, 300));
  comprobar(!/A Personajes/.test(informe), `alguna imagen no se reconoció por su nombre: ${informe}`);
  await vista('familia-imagenes');
  // Todas las pegatinas conseguidas, para verlas en el álbum.
  await p.evaluate(async () => {
    const bd = await import('./core/db.js');
    const { TODAS } = await import('./core/coleccion.js');
    await bd.escribir('estado', { pegatinas: TODAS.map((x) => x.id), sesiones: 0, dominadosPremiados: 0, pendientes: 0, personajes: [] }, 'coleccion');
  });
  for (let k = 0; k < 6 && !(await p.isVisible('[aria-label="Mi álbum"]')); k++) await p.click('[aria-label="Volver"], [aria-label="Inicio"]').catch(() => {});
  await p.waitForSelector('[aria-label="Mi álbum"]');
  await vista('mapa');
  await p.click('[aria-label="Mi álbum"]');
  await p.waitForSelector('.album');
  for (const pag of await p.$$eval('.pestana[data-pagina]', (bs) => bs.map((b) => b.dataset.pagina))) {
    await p.click(`.pestana[data-pagina="${pag}"]`);
    await p.waitForTimeout(3000); // las pegatinas entran una a una
    await vista(`album-${pag}`);
  }
  await p.click('[aria-label="Inicio"]');
  // Tableros y juegos de la mesa.
  for (const [juego, jug, op] of [['oca', [YO, TABLET], {}], ['escaleras', [YO, TABLET], {}], ['tres', [YO, PERSONA], {}], ['domino', [YO, PERSONA], {}],
    ['bingo', [YO, TABLET], {}], ['memoria-turnos', [YO, PERSONA], { cartas: 'dibujos' }], ['adivina', [YO, TABLET], {}], ['carrera', [YO, TABLET], {}], ['puzle', [YO, TABLET], {}], ['topo', [YO, PERSONA], {}], ['fruta', [YO, PERSONA], {}], ['parchis', [YO, TABLET], {}], ['diferencias', [YO, PERSONA], {}]]) {
    await abrirMesa(juego, jug, { opciones: op });
    await p.waitForTimeout(600);
    await vista(`mesa-${juego}`);
    await volverAlMenuMesa();
  }
  await abrirMesa('flota', [YO, TABLET], { opciones: { modo: 'duelo', tamano: 5 } });
  await p.click('[aria-label="Barcos al azar"]');
  await vista('mesa-flota-esconder');
  await volverAlMenuMesa();
  for (let k = 0; k < 6 && !(await p.isVisible('[aria-label="Taller de pintar y construir"]')); k++) await p.click('[aria-label="Volver"], [aria-label="Inicio"]').catch(() => {});
  // Taller.
  for (const t of ['Pintar', 'Colorear', 'Construir']) {
    await p.click('[aria-label="Taller de pintar y construir"]');
    await p.click(`[aria-label="${t}"]`);
    await p.waitForTimeout(600);
    await vista(`taller-${t}`);
    for (let k = 0; k < 6 && !(await p.isVisible('[aria-label="Taller de pintar y construir"]')); k++) await p.click('[aria-label="Inicio"]').catch(() => p.click('[aria-label="Volver"]').catch(() => {}));
  }
  // Todos los juegos de todas las asignaturas.
  const nombres = await p.$$eval('.lugar[aria-label]', (l) => l.map((x) => x.getAttribute('aria-label')));
  for (const nombre of nombres) {
    if (/Taller|Mi |Repaso|Jugamos|Familia|Reino/i.test(nombre)) continue;
    await p.click(`[aria-label="${nombre}"]`);
    if (!(await p.waitForSelector('.elegir-juego', { timeout: 3000 }).catch(() => null))) { await p.click('[aria-label="Inicio"]').catch(() => {}); continue; }
    await vista(`asig-${nombre}`);
    const n = (await p.$$('.elegir-juego .baldosa:not(.aprende)')).length;
    for (let i = 0; i < n; i++) {
      await p.click(`.elegir-juego .baldosa:not(.aprende) >> nth=${i}`);
      await p.waitForTimeout(1200);
      await vista(`juego-${nombre}-${i}`);
      await p.click('[aria-label="Inicio"]');
      await p.click(`[aria-label="${nombre}"]`);
      await p.waitForSelector('.elegir-juego');
    }
    await p.click('[aria-label="Inicio"]');
  }
});

await paso('en vertical también se ve', async () => {
  await p.setViewportSize({ width: 820, height: 1180 });
  await p.waitForSelector('.opcion');
  const desborda = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  comprobar(!desborda, 'la página se sale por los lados');
});

await navegador.close();
servidor.close();

const total = tiempos.reduce((t, [ms]) => t + ms, 0);
console.log(`\n⏱ ${(total / 1000).toFixed(0)} s en total. Los más lentos (para optimizarlos):`);
for (const [ms, nombre] of tiempos.sort((x, y) => y[0] - x[0]).slice(0, 6)) console.log(`   ${(ms / 1000).toFixed(1)} s  ${nombre}`);

for (const e of errores) console.log('✖', e);
if (fallos || errores.length) {
  console.log(`\n✖ ${fallos} paso(s) fallido(s), ${errores.length} error(es). Capturas: fallo-*.png`);
  process.exit(1);
}
console.log('\n✔ La app funciona en el navegador.');
