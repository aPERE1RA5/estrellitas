// Con el mapa en pantalla y sin tocar nada (CPU ×6): ¿cuánto trabaja el hilo principal por segundo?
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../', import.meta.url).pathname);
const { chromium } = require('playwright');
const raiz = path.resolve(process.argv[2] || new URL('../../_site', import.meta.url).pathname);
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.txt': 'text/plain', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => {
  let f = path.join(raiz, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  try { if ((await stat(f)).isDirectory()) f = path.join(f, 'index.html'); const d = await readFile(f); r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const nav = await chromium.launch({ args: ['--enable-gpu-rasterization'] });
const ctx = await nav.newContext({ viewport: { width: 1333, height: 800 } });
const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${srv.address().port}/?sw`);
await p.click('.empezar');
await p.waitForSelector('.saludo-seguir, .baldosa');
if (await p.$('.saludo-seguir')) { await p.click('.saludo-seguir', { force: true }); await p.waitForSelector('.saludo-tienda'); await p.click('.saludo-seguir:not(.oculto)', { force: true }); } // primer saludo
await p.waitForSelector('[aria-label="Taller de pintar y construir"]');
await p.waitForTimeout(6000);
const ir = process.argv[4];
if (ir) {
  await p.evaluate(() => localStorage.setItem('estrellitas-rapido', '0'));
  for (const paso of ir.split('|')) { await p.click(paso, { force: true }); await p.waitForTimeout(2500); }
  await p.waitForTimeout(4000);
}
const apagar = process.argv[3];
if (apagar) await p.addStyleTag({ content: `${apagar} { animation: none !important; }` });
await p.waitForTimeout(500);
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
await nav.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
await p.waitForTimeout(3000);
const traza = JSON.parse((await nav.stopTracing()).toString());
const hilo = traza.traceEvents.find((e) => e.name === 'thread_name' && e.args?.name === 'CrRendererMain');
const suma = {};
let total = 0;
for (const e of traza.traceEvents) {
  if (e.ph !== 'X' || !e.dur || (hilo && (e.pid !== hilo.pid || e.tid !== hilo.tid))) continue;
  if (e.name === 'RunTask') total += e.dur / 1000;
  if (['UpdateLayoutTree', 'Layout', 'Paint', 'PrePaint', 'Layerize', 'FunctionCall', 'TimerFire', 'FireAnimationFrame', 'Commit'].includes(e.name)) suma[e.name] = (suma[e.name] || 0) + e.dur / 1000;
}
console.log(`${(ir || 'mapa').slice(0, 40).padEnd(40)} ${(apagar || 'todo animado').padEnd(20)} hilo principal ocupado: ${(total / 3).toFixed(0)} ms por segundo (${(total / 30).toFixed(0)} %) · ` + Object.entries(suma).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / 3).toFixed(0)}`).join(' · ') + ' (ms/s)');
await nav.close(); srv.close();
