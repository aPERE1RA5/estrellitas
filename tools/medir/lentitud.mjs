// Mide la app como en la tablet: instalada (service worker), procesador lento (CPU ×N), y cuánto tarda cada toque en responder.
// Uso: node tools/medir/lentitud.mjs [carpeta=_site] [cpu=6] [sinPrecalentar]
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../', import.meta.url).pathname);
const { chromium } = require('playwright');

const raiz = path.resolve(process.argv[2] || new URL('../../_site', import.meta.url).pathname);
const CPU = Number(process.argv[3] || 6);
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.txt': 'text/plain', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer(async (q, r) => {
  let f = path.join(raiz, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  try { if ((await stat(f)).isDirectory()) f = path.join(f, 'index.html'); const d = await readFile(f); r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const URL_APP = `http://127.0.0.1:${srv.address().port}/?sw`;
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1333, height: 800 } });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('  error:', e.message));
p.on('console', (m) => { if (m.text().startsWith('T ')) console.log('    ', m.text()); });

// 1) Primera vez (sin limitar): instalar, crear personaje y dejar que se guarde toda la voz.
await p.goto(URL_APP);
await p.click('.empezar');
await p.waitForSelector('.saludo-seguir, .baldosa');
if (await p.$('.saludo-seguir')) { await p.click('.saludo-seguir', { force: true }); await p.waitForSelector('.saludo-tienda'); await p.click('.saludo-seguir:not(.oculto)', { force: true }); } // primer saludo
await p.waitForSelector('.baldosa');
for (let i = 0; i < 240; i++) {
  const n = await p.evaluate(async () => ((await caches.keys()).includes('estrellitas-voz-1') ? (await (await caches.open('estrellitas-voz-1')).keys()).length : 0));
  if (n >= 2271) break;
  await p.waitForTimeout(500);
}

// 2) Como en la tablet: se vuelve a abrir la app instalada, con el procesador lento.
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
await p.addInitScript(() => {
  window.__largas = [];
  addEventListener('click', () => { window.__clic = performance.now(); }, true);
  // ¿Cuánto se retrasan los temporizadores? (hilo ocupado con animaciones)
  window.__retraso = [];
  const tic = () => { const t = performance.now(); setTimeout(() => { window.__retraso.push(performance.now() - t - 100); tic(); }, 100); };
  tic();
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__largas.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
});
const t0 = Date.now();
await p.goto(URL_APP);
await p.waitForSelector('.empezar', { state: 'visible' });
const tPortada = Date.now() - t0;
let peticiones = [];
p.on('requestfinished', async (q) => { const t = q.timing(); peticiones.push([Date.now(), new URL(q.url()).pathname, Math.round(t.responseEnd)]); });
const medir = async (nombre, accion, listo) => {
  // Dentro de la página: desde el toque hasta que se pinta el primer fotograma con la pantalla nueva (sin lo que tarda Playwright).
  await p.evaluate((sel) => {
    window.__largas = [];
    window.__fin = new Promise((resolver) => {
      const mirar = () => {
        if (document.querySelector(sel)) { requestAnimationFrame(() => setTimeout(() => resolver(performance.now() - window.__clic), 0)); return true; }
        return false;
      };
      const o = new MutationObserver(() => { if (mirar()) o.disconnect(); });
      o.observe(document.body, { childList: true, subtree: true });
    });
  }, listo.split(',')[0].trim());
  await accion();
  const ms = Math.round(await p.evaluate(() => window.__fin));
  const largas = await p.evaluate(() => window.__largas);
  console.log(`${nombre.padEnd(34)} ${String(ms).padStart(5)} ms   tareas largas: ${largas.length} (${largas.reduce((a, b) => a + b, 0)} ms)`);
  await p.waitForSelector(listo, { state: 'attached', timeout: 60000 });
  await p.waitForTimeout(1500);
  return ms;
};
console.log(`CPU ×${CPU} · portada ${tPortada} ms`);
await medir('empezar → mapa', () => p.click('.empezar', { force: true }), '.baldosa');
const asig = await p.getAttribute('.baldosa[aria-label]:not([aria-label="Familia (adultos)"]):not([aria-label^="Taller"]) >> nth=0', 'aria-label').catch(() => null);
const lugar = '[aria-label="Números del 1 al 20"]';
await medir('mapa → Números (elegir juego)', () => p.click(lugar, { force: true }), '.elegir-juego');
await medir('elegir juego → primera pregunta', () => p.click('.elegir-juego .baldosa:not(.aprende) >> nth=0', { force: true }), '.pantalla.sesion, .opcion, .juego');
await medir('salir al mapa', () => p.click('[aria-label="Inicio"], .barra [aria-label="Volver"] >> nth=0', { force: true }), '[aria-label="Taller de pintar y construir"]');
await medir('mapa → Números otra vez', () => p.click(lugar, { force: true }), '.elegir-juego');
await medir('volver al mapa', () => p.click('[aria-label="Inicio"], [aria-label="Volver"] >> nth=0', { force: true }), '[aria-label="Taller de pintar y construir"]');
await medir('mapa → Taller', () => p.click('[aria-label="Taller de pintar y construir"]', { force: true }), '.taller, .pantalla.taller');
await medir('volver al mapa', () => p.click('[aria-label="Inicio"], [aria-label="Volver"] >> nth=0', { force: true }), '[aria-label="Taller de pintar y construir"]');
await medir('mapa → Mi álbum', () => p.click('[aria-label="Mi álbum"]', { force: true }), '.album, .pantalla.album');
await medir('volver al mapa', () => p.click('[aria-label="Inicio"], [aria-label="Volver"] >> nth=0', { force: true }), '[aria-label="Taller de pintar y construir"]');
await medir('mapa → Mi avatar', () => p.click('[aria-label="Mi avatar"]', { force: true }), '.tienda, .pantalla.avatar, .avatar-tienda');
await medir('volver al mapa', () => p.click('[aria-label="Inicio"], [aria-label="Volver"] >> nth=0', { force: true }), '[aria-label="Taller de pintar y construir"]');
await medir('mapa → Familia (reto)', () => p.click('[aria-label="Familia (adultos)"]', { force: true }), '.reto, .familia');
await nav.close(); srv.close();
