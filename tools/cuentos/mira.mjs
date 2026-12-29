// Ver una escena de un cuento sin abrir la app, también de los que están a medio montar (EN_OBRAS):
//   node tools/cuentos/mira.mjs <cuento> <escena> <ancho>x<alto> <prisa> <carpeta> [segundo…]
// Guarda una captura en cada segundo pedido y, si no se pone FIN=0, dice cuánto tarda la escena sola, sin tocar nada (si no acaba, algo espera para siempre).
// En vertical, la lámina de la app mide 0,82 de alto por 1 de ancho: 400x328.
import { createServer } from 'node:http'; import { existsSync, readFileSync } from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [cu, es, vp, prisa, sal, ...ts] = process.argv.slice(2), [w, h] = vp.split('x').map(Number), R = path.resolve(import.meta.dirname, '../..'), T = { '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
const sv = createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(R, u); if (u === '/v') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><link rel=stylesheet href=/styles/cuentos.css><style>body{margin:0;background:#000}#l{position:fixed;inset:0}.lamina-cuento{position:absolute;inset:0}canvas{width:100%;height:100%;display:block}</style><div id=l></div>'); } if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || (f.endsWith('.css') ? 'text/css' : 'application/octet-stream') }); r.end(readFileSync(f)); }).listen(0);
await new Promise((o) => sv.once('listening', o)); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } });
let ne = 0; p.on('pageerror', (e) => ++ne < 3 && console.log('ERROR', e.stack?.slice(0, 500))); p.on('console', (m) => !/GPU stall/.test(m.text()) && /error|warn/.test(m.type()) && console.log(m.text().slice(0, 300)));
await p.goto(`http://localhost:${sv.address().port}/v`);
await p.evaluate(async ([k, n, pr]) => { const { crearMotor } = await import('/ui/cuentos/motor.js'), C = await import('/core/cuentos.js'), c = C.cuentoPorId(k), { ESCENAS } = await c.modulo(), [e, f] = ESCENAS[n - 1];
  const m = window.m = crearMotor({ raiz: document.getElementById('l'), url: (x) => `/cuentos/${c.id}/${x}.webp`, cajas: await (await fetch(`/cuentos/${c.id}/${c.cajas || 'cajas.json'}`)).json(), frases: C.frasesDe(c), voz: async () => null, volumen: 0, efectos: false }); m.prisa(pr); m.fijaCamara(...e.camara); m.cuenta(e, f).then(() => { window.fin = m.e.A; }).catch((x) => { window.fin = -1; throw x; }); }, [cu, Number(es), Number(prisa)]);
const t0 = Date.now();
for (const t of ts) { await p.waitForFunction((s) => window.m.e.A >= s || window.fin, Number(t), { timeout: 45000, polling: 20 }); await p.screenshot({ path: `${sal}/${cu}-${es}-${w}-${String(t).padStart(3, '0')}.png` }); if (await p.evaluate(() => window.fin)) break; }
if (process.env.FIN !== '0') { await p.waitForFunction(() => window.fin, null, { timeout: 40000 }).catch(() => {}); console.log(es, vp, 'acaba en', await p.evaluate(() => [window.fin, window.m.e.A]), (Date.now() - t0) / 1000); }
await b.close(); sv.close();
