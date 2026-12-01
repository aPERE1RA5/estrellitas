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
    console.log('✖', nombre, '\n   ', e.message.split('\n')[0]);
    await p.screenshot({ path: path.join(RAIZ, `fallo-${fallos}.png`) }).catch(() => {});
    // Volver al inicio para que el siguiente paso empiece limpio.
    await p.goto(`${URL_APP}?sw`).catch(() => {});
    await p.click('.empezar').catch(() => {});
  }
}
const comprobar = (cond, mensaje) => { if (!cond) throw new Error(mensaje); };

async function responderPregunta() {
  await p.waitForSelector('.opcion:not(.descartada)', { timeout: 20000 });
  for (const o of await p.$$('.opcion')) {
    await o.tap();
    await p.waitForTimeout(100);
    if (await p.$('.opcion.bien')) break;
  }
  await p.waitForFunction(() => !document.querySelector('.opcion.bien') || document.querySelector('.fin'), null, { timeout: 30000 });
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

await paso('arranca y muestra el inicio', async () => {
  await p.goto(`${URL_APP}?sw`);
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

await paso('el repaso inteligente funciona', async () => {
  await p.click('[aria-label="Repaso inteligente"]');
  await responderPregunta();
  await p.click('[aria-label="Inicio"]');
});

await paso('la tienda del avatar se abre y cambia de pestaña', async () => {
  await p.click('[aria-label="Mi avatar"]');
  await p.click('.pestana >> nth=4');
  await p.waitForSelector('.rejilla-tienda .elemento');
  await p.click('[aria-label="Inicio"]');
});

await paso('Familia: reto de adultos y pantalla con progreso', async () => {
  await entrarFamilia();
  comprobar(await p.$('.fila-progreso'), 'no hay filas de progreso');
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
