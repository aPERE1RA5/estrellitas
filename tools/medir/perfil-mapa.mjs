// Perfil del procesador al volver al mapa (CPU ×6): qué funciones gastan más.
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
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1333, height: 800 } });
const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${srv.address().port}/?sw`);
await p.click('.empezar');
await p.waitForSelector('.saludo-seguir, .baldosa');
if (await p.$('.saludo-seguir')) { await p.click('.saludo-seguir', { force: true }); await p.waitForSelector('.saludo-tienda'); await p.click('.saludo-seguir:not(.oculto)', { force: true }); } // primer saludo
await p.waitForSelector('[aria-label="Taller de pintar y construir"]');
await p.waitForTimeout(3000);
await p.click('[aria-label="Taller de pintar y construir"]', { force: true });
await p.waitForTimeout(1500);
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
await cdp.send('Profiler.enable');
await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
// Tracing para ver estilo/maquetación/pintado además de JS.
await nav.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
await cdp.send('Profiler.start');
await p.click('[aria-label="Inicio"], [aria-label="Volver"] >> nth=0', { force: true });
await p.waitForSelector('[aria-label="Taller de pintar y construir"]');
await p.waitForTimeout(800);
const { profile } = await cdp.send('Profiler.stop');
const traza = JSON.parse((await nav.stopTracing()).toString());
// JS: tiempo propio por función.
const porId = new Map(profile.nodes.map((n) => [n.id, n]));
const propio = new Map();
const dt = profile.timeDeltas;
profile.samples.forEach((id, i) => {
  const n = porId.get(id);
  const f = n.callFrame;
  const k = `${f.functionName || '(anónima)'} ${f.url ? path.basename(f.url) + ':' + (f.lineNumber + 1) : ''}`;
  propio.set(k, (propio.get(k) || 0) + (dt[i] || 0) / 1000);
});
console.log('JS (tiempo propio, ms):');
for (const [k, v] of [...propio].sort((a, b) => b[1] - a[1]).slice(0, 18)) console.log(`  ${v.toFixed(0).padStart(5)}  ${k}`);
// Hilo principal: estilo, maquetación, pintado…
const suma = {};
for (const e of traza.traceEvents) {
  if (e.ph !== 'X' || !e.dur) continue;
  if (['UpdateLayoutTree', 'Layout', 'Paint', 'PrePaint', 'Layerize', 'ParseHTML', 'FunctionCall', 'EvaluateScript', 'v8.compile', 'ParseAuthorStyleSheet', 'Decode Image', 'ImageDecodeTask', 'RasterTask', 'HitTest', 'IntersectionObserverController::computeIntersections'].includes(e.name)) suma[e.name] = (suma[e.name] || 0) + e.dur / 1000;
}
console.log('Hilo principal (ms):', Object.entries(suma).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(' · '));
const nodos = await p.evaluate(() => ({ nodos: document.querySelectorAll('*').length, svg: document.querySelectorAll('svg *').length, img: document.images.length, animados: document.getAnimations().length }));
console.log('Mapa:', JSON.stringify(nodos));
const anim = await p.evaluate(() => {
  const r = {};
  for (const a of document.getAnimations()) {
    const t = a.effect?.target;
    const props = [...new Set((a.effect?.getKeyframes?.() || []).flatMap((k) => Object.keys(k).filter((x) => !['offset', 'computedOffset', 'easing', 'composite'].includes(x))))].join('+');
    const clave = `${a.animationName || a.constructor.name} [${props}] en .${[...(t?.classList || [])].slice(0, 2).join('.')}`;
    r[clave] = (r[clave] || 0) + 1;
  }
  return r;
});
for (const [k, v] of Object.entries(anim).sort((a, b) => b[1] - a[1])) console.log(`  ${v}× ${k}`);
await nav.close(); srv.close();
