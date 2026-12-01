// Prueba la app en un navegador de verdad (Chromium con Playwright), como la usaría una niña
// en una tablet y como la usaría un adulto en Familia. Se ejecuta antes de cada publicación:
// si algo se rompe, no se publica.
//
//   node tools/preparar-publicacion.mjs _site
//   node tools/prueba-navegador.mjs _site
//
// Necesita Playwright:  npm install --no-save playwright  y  npx playwright install chromium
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
  '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json',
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
  viewport: { width: 1180, height: 820 }, hasTouch: true, reducedMotion: 'reduce', acceptDownloads: true,
});
const p = await contexto.newPage();
const errores = [];
p.on('pageerror', (e) => errores.push(`Error en la página: ${e.message}`));
p.on('console', (m) => m.type() === 'error' && errores.push(`Consola: ${m.text()}`));
p.on('dialog', (d) => d.accept());

p.setDefaultTimeout(10000);
let fallos = 0;
async function paso(nombre, fn) {
  try {
    await fn();
    console.log('✔', nombre);
  } catch (e) {
    fallos++;
    const esperando = e.message.split('\n').find((l) => l.includes('waiting for'));
    console.log('✖', nombre, '\n   ', e.message.split('\n')[0], esperando ? `\n    ${esperando.trim()}` : '');
    await p.screenshot({ path: path.join(RAIZ, `fallo-${fallos}.png`) }).catch(() => {});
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

/** Toca la estrella de inicio; si es la primera vez, también crea el personaje. */
async function empezar() {
  await p.click('.empezar');
  await p.waitForSelector('.crear-avatar, .baldosa, .dormir');
  if (await p.$('.crear-avatar')) await p.click('[aria-label="Listo"]');
}

/** Enciende o apaga la voz desde Familia (apagada, las pruebas de juegos van mucho más rápido). */
async function conVoz(activa) {
  await entrarFamilia();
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

async function entrarFamilia() {
  await p.click('[aria-label="Familia (adultos)"]');
  const [a, b] = (await p.textContent('.reto-pregunta')).match(/\d+/g).map(Number);
  for (const d of String(a * b)) await p.click(`.tecla:text-is("${d}")`);
  await p.click('.tecla:text-is("✓")');
  await p.waitForSelector('.familia');
}

const leerBD = (almacen) => p.evaluate((a) => new Promise((r) => {
  const q = indexedDB.open('estrellitas');
  q.onsuccess = () => { const t = q.result.transaction(a); const g = t.objectStore(a).getAll(); t.oncomplete = () => r(g.result); };
}), almacen);

await paso('primera vez: crea su personaje desde cero y entra', async () => {
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.crear-avatar');
  comprobar((await p.$$('.crear-avatar .pestana')).length === 4, 'faltan las pestañas de creación');
  comprobar(!(await p.$('.crear-avatar .precio')), 'al crear el personaje no debe haber precios');
  await p.click('.pestana >> nth=1'); // peinado
  await p.click('.elemento >> nth=3');
  await p.click('.pestana >> nth=3'); // ropa
  await p.click('.elemento >> nth=2');
  await p.click('[aria-label="Listo"]');
  await p.waitForSelector('.baldosa');
  const [avatar, creado] = await p.evaluate(() => new Promise((r) => {
    const q = indexedDB.open('estrellitas');
    q.onsuccess = () => {
      const t = q.result.transaction('estado');
      const a = t.objectStore('estado').get('avatar');
      const c = t.objectStore('estado').get('avatarCreado');
      t.oncomplete = () => r([a.result, c.result]);
    };
  }));
  comprobar(creado === true && avatar?.peloEstilo, 'no se ha guardado el personaje');
  // La segunda vez ya no se pide crearlo.
  await p.reload();
  await p.click('.empezar');
  await p.waitForSelector('.baldosa');
});

const asignaturas = await p.$$eval('.baldosa:not(.repaso)', (bs) => bs.map((b) => b.getAttribute('aria-label')));
await paso(`hay asignaturas en el inicio (${asignaturas.join(', ')})`, async () => comprobar(asignaturas.length > 0, 'ninguna'));

for (const nombre of asignaturas) {
  await paso(`«${nombre}» abre y se puede responder`, async () => {
    await p.click(`[aria-label="${nombre}"]`);
    if (await p.$('.elegir-juego')) await p.click('.elegir-juego .baldosa >> nth=0');
    await responderPregunta();
    await p.click('[aria-label="Inicio"]');
    await p.waitForSelector('.inicio');
  });
}

await paso('una sesión completa guarda el progreso y da estrellas', async () => {
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  if (await p.$('.elegir-juego')) await p.click('.elegir-juego .baldosa >> nth=0');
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
  if (await p.$('.elegir-juego')) await p.click('.elegir-juego .baldosa >> nth=0');
  while (!(await p.$('.fin'))) await responderPregunta();
  await p.waitForSelector('.premio .progreso-premio');
  await p.click('[aria-label="Inicio"]');
});

await paso('ayudas: tras fallar, la respuesta brilla y nunca se marca nada en rojo', async () => {
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  if (await p.$('.elegir-juego')) await p.click('.elegir-juego .baldosa >> nth=0');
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
  await p.waitForSelector('.tablero');
  const pares = await p.$$eval('.carta', (c) => c.map((x) => x.dataset.par));
  const ids = [...new Set(pares)];
  comprobar(ids.length >= 2 && ids.length * 2 === pares.length, 'cada ítem debe tener exactamente dos cartas');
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
    await p.waitForTimeout(900);
  }
  await p.waitForSelector('.fin', { timeout: 20000 });
  await p.click('[aria-label="Inicio"]');
});

await paso('canjear premio: con estrellas, el regalo lleva a la tienda y se desbloquea', async () => {
  await escribirEstado('estrellas', 30);
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.baldosa');
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  if (await p.$('.elegir-juego')) await p.click('.elegir-juego .baldosa >> nth=0');
  while (!(await p.$('.fin'))) await responderPregunta();
  await p.waitForSelector('.premio.listo');
  await p.click('[aria-label="Canjear premio"]');
  await p.waitForSelector('.tienda .comprar');
  await p.click('.tienda .comprar');
  await p.waitForSelector('.tienda .comprar', { state: 'detached', timeout: 5000 }); // la compra termina y desaparece
  await p.click('[aria-label="Inicio"]');
});

await paso('voz encendida de nuevo', () => conVoz(true));

await paso('animaciones: destello al tocar, confeti al acertar, se limpian solas y se pueden apagar', async () => {
  // El resto de la prueba va con «reducir movimiento»; aquí se prueban los efectos de verdad.
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  const jugarYAcertar = async () => {
    await p.click(`[aria-label="${asignaturas[0]}"]`, { force: true });
    if (await p.$('.elegir-juego')) await p.click('.elegir-juego .baldosa >> nth=0', { force: true });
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
    await entrarFamilia();
    await p.getByLabel('Animaciones y efectos', { exact: false }).setChecked(false);
    comprobar(await p.evaluate(() => document.body.classList.contains('sin-animaciones')), 'no se apagaron las animaciones');
    await p.click('[aria-label="Inicio"]');
    await jugarYAcertar();
    await p.waitForSelector('.opcion.bien');
    await p.waitForTimeout(600);
    comprobar((await p.locator('.particula').count()) === 0, 'salen partículas con las animaciones apagadas');
    await p.click('[aria-label="Inicio"]');
    await entrarFamilia();
    await p.getByLabel('Animaciones y efectos', { exact: false }).setChecked(true);
    await p.click('[aria-label="Inicio"]');
  } finally {
    await p.emulateMedia({ reducedMotion: 'reduce' });
  }
});

await paso('el repaso inteligente funciona (con el juego que le toque: elegir, contar o memoria)', async () => {
  const vistos = new Set();
  for (let vez = 0; vez < 6; vez++) {
    await p.click('[aria-label="Repaso inteligente"]');
    await p.waitForSelector('.opcion, .juego-contar, .tablero', { timeout: 20000 });
    vistos.add((await p.$('.juego-contar')) ? 'contar' : (await p.$('.tablero')) ? 'memoria' : 'elegir');
    await p.click('[aria-label="Inicio"]');
    await p.waitForSelector('.inicio');
  }
  console.log(`   (en 6 repasos salieron: ${[...vistos].join(', ')})`);
});

await paso('la tienda del avatar se abre y cambia de pestaña', async () => {
  await p.click('[aria-label="Mi avatar"]');
  await p.click('.pestana >> nth=4');
  await p.waitForSelector('.rejilla-tienda .elemento');
  await p.click('[aria-label="Inicio"]');
});

await paso('Familia: reto de adultos, progreso, tiempo de juego, voz y aviso de copia', async () => {
  await entrarFamilia();
  comprobar(await p.$('.fila-progreso'), 'no hay filas de progreso');
  comprobar(await p.$('text=Tiempo de juego'), 'falta el tiempo de juego');
  comprobar(await p.$('label:has-text("Voz en español") select'), 'falta el selector de voz');
  comprobar(await p.$('text=Haz una copia de seguridad'), 'falta el aviso de copia');
});

await paso('Mis imágenes: subir, recortar y guardar un favorito', async () => {
  await p.click('text=Abrir mis imágenes');
  const [selector] = await Promise.all([p.waitForEvent('filechooser'), p.click('[aria-label="Añadir favoritos"]')]);
  await selector.setFiles(path.join(RAIZ, 'icons', 'icono-512.png'));
  await p.click('[aria-label="Guardar"]');
  await p.waitForSelector('.rejilla-imagenes .con-imagen img');
  const tamanos = await p.evaluate(() => new Promise((r) => {
    const q = indexedDB.open('estrellitas');
    q.onsuccess = () => {
      const g = q.result.transaction('imagenes').objectStore('imagenes').getAll();
      g.onsuccess = () => r(g.result.map((x) => x.blob.size));
    };
  }));
  comprobar(tamanos.length === 1, `se esperaba 1 imagen guardada y hay ${tamanos.length}`);
  comprobar(tamanos[0] < 200 * 1024, `la imagen ocupa ${Math.round(tamanos[0] / 1024)} KB (demasiado)`);
  await p.click('[aria-label="Volver"]');
});

await paso('la copia de seguridad incluye progreso e imágenes', async () => {
  if (!(await p.$('.familia'))) await entrarFamilia();
  const [descarga] = await Promise.all([p.waitForEvent('download'), p.click('text=Exportar copia')]);
  const copia = JSON.parse(await readFile(await descarga.path(), 'utf8'));
  comprobar(copia.progreso.length > 0 && copia.imagenes.length === 1, 'copia incompleta');
  await p.click('[aria-label="Inicio"]');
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
  await p.click('text=Entrar en modo prueba');
  await p.waitForSelector('.empezar');
  await p.click('.empezar');
  await p.waitForSelector('.crear-avatar'); // los datos de prueba empiezan de cero
  await p.click('[aria-label="Listo"]');
  await p.waitForSelector('.franja-prueba');
  // Jugar una pregunta en modo prueba
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  if (await p.$('.elegir-juego')) await p.click('.elegir-juego .baldosa >> nth=0');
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
});

await paso('límite diario: al acabarse el tiempo «se van a dormir» y un adulto puede dar más', async () => {
  const d = new Date();
  const fecha = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await escribirEstado('tiempo', { fecha, segundos: 24 * 3600, extraMinutos: 0 });
  await p.goto(`${URL_APP}?sw`);
  await p.click('.empezar');
  await p.waitForSelector('.dormir');
  comprobar(!(await p.$('.baldosa')), 'con el tiempo agotado no debería poder jugar');
  await entrarFamilia();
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

await paso('funciona sin conexión (service worker)', async () => {
  await p.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 10000 });
  await contexto.setOffline(true);
  await p.reload();
  await p.click('.empezar');
  await p.click(`[aria-label="${asignaturas[0]}"]`);
  if (await p.$('.elegir-juego')) await p.click('.elegir-juego .baldosa >> nth=0');
  await p.waitForSelector('.opcion');
  await contexto.setOffline(false);
});

await paso('en vertical también se ve', async () => {
  await p.setViewportSize({ width: 820, height: 1180 });
  await p.waitForSelector('.opcion');
  const desborda = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  comprobar(!desborda, 'la página se sale por los lados');
});

await navegador.close();
servidor.close();

for (const e of errores) console.log('✖', e);
if (fallos || errores.length) {
  console.log(`\n✖ ${fallos} paso(s) fallido(s), ${errores.length} error(es). Capturas: fallo-*.png`);
  process.exit(1);
}
console.log('\n✔ La app funciona en el navegador.');
