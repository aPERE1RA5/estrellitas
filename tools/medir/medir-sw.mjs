// Mide la instalación del service worker: tiempo hasta que controla la página y bytes descargados.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../', import.meta.url).pathname);
const { chromium } = require('playwright');

const raiz = path.resolve(process.argv[2] || new URL('../../_site', import.meta.url).pathname);
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
let bytes = 0, peticiones = 0, mp3 = 0;
const srv = http.createServer(async (q, r) => {
  let f = path.join(raiz, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  try { if ((await stat(f)).isDirectory()) f = path.join(f, 'index.html'); const d = await readFile(f); bytes += d.length; peticiones++; if (f.endsWith('.mp3')) mp3++; r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const url = `http://127.0.0.1:${srv.address().port}/`;
const nav = await chromium.launch();
const p = await (await nav.newContext()).newPage();
const t0 = Date.now();
await p.goto(`${url}?sw`);
await p.waitForSelector('.empezar, .baldosa', { timeout: 60000 });
const tPantalla = Date.now() - t0;
await p.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 120000 });
const tControl = Date.now() - t0;
console.log(`pantalla ${tPantalla} ms · service worker controla a los ${tControl} ms · ${peticiones} peticiones (${mp3} mp3), ${(bytes / 1e6).toFixed(1)} MB hasta ahí`);
// Espera a que la caché de grabaciones se llene (en segundo plano) y cuenta.
const tInicio = Date.now();
let n = 0;
for (let i = 0; i < 240; i++) {
  n = await p.evaluate(async () => { let k = 0; for (const c of await caches.keys()) k += (await (await caches.open(c)).keys()).filter((x) => x.url.endsWith('.mp3')).length; return k; });
  if (n >= 2271) break;
  await p.waitForTimeout(500);
}
console.log(`grabaciones en caché: ${n} (a los ${Date.now() - t0} ms; ${Date.now() - tInicio} ms después de controlar) · ${(bytes / 1e6).toFixed(1)} MB en total`);
await nav.close(); srv.close();
