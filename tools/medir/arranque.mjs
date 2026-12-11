// Qué se descarga hasta ver el mapa (sin service worker), por tipo, y tiempo hasta el mapa.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../', import.meta.url).pathname);
const { chromium } = require('playwright');
const raiz = new URL('../../_site', import.meta.url).pathname;
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const porTipo = {};
const grandes = [];
const srv = http.createServer(async (q, r) => {
  let f = path.join(raiz, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  try { if ((await stat(f)).isDirectory()) f = path.join(f, 'index.html'); const d = await readFile(f); const t = path.extname(f); porTipo[t] = porTipo[t] || { n: 0, kb: 0 }; porTipo[t].n++; porTipo[t].kb += d.length / 1024; grandes.push([d.length, path.relative(raiz, f)]); r.writeHead(200, { 'content-type': tipos[t] || 'application/octet-stream' }); r.end(d); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const nav = await chromium.launch();
const p = await (await nav.newContext({ viewport: { width: 1180, height: 820 } })).newPage();
const cdp = await p.context().newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); // tablet modesta
const t0 = Date.now();
await p.goto(`http://127.0.0.1:${srv.address().port}/`);
await p.waitForSelector('.empezar', { timeout: 60000 });
const tPortada = Date.now() - t0;
await p.click('.empezar');
await p.waitForLoadState('networkidle');
console.log(`portada ${tPortada} ms · tras empezar (crear personaje) ${Date.now() - t0} ms (CPU ×4 más lenta)`);
for (const [t, v] of Object.entries(porTipo)) console.log(`${t}: ${v.n} archivos, ${v.kb.toFixed(0)} KB`);
console.log('más pesados:', grandes.sort((a, b) => b[0] - a[0]).slice(0, 8).map(([b, f]) => `${f} ${(b / 1024).toFixed(0)} KB`).join(' · '));
await nav.close(); srv.close();
