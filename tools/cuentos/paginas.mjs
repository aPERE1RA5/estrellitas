// Miniaturas de «elegir página»: cada escena montada en la app, en el segundo que se diga (que se reconozca y no asuste).
// Uso (desde la raíz): node tools/cuentos/paginas.mjs <cuento> <salida> <escena:segundo[:nombre]> ...   Caperucita: 1:4 2:12 3:14 4:16 5:102 6:14 7:2 8:30 9:18 10:1 11:34 12:9 13:44 14:30 15:46 (la 10, después, recortada de `7-fondo`: el gorro y los ojos, sin la boca); Los tres cerditos: 1:6 2:50 3:34 4:60 5:44 6:8 7:10 8:45 9:56 10:72; El gato con botas: 1:9 2:45 3:35 4:14 5:22 6:12 7:12 8:12 9:5 10:44; Hansel y Gretel: 1:14 2:12 3:14 4:15 5:34 6:3.5 7:24 8:31 9:24 10:11 11:33 12:30 13:5 14:72 15:6, y sus miniaturas de ordenar (sus láminas van sin gente) 1:14:mini-1 2:12:mini-2 5:34:mini-3 6:15:mini-4 8:31:mini-5 9:24:mini-6 12:30:mini-7 15:47:mini-8
import { createServer } from 'node:http'; import { writeFileSync, existsSync, readFileSync } from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const [id, sale, ...es] = process.argv.slice(2), T = { '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
const sv = createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(process.cwd(), u); if (u === '/v') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><style>body{margin:0}.lamina-cuento{position:fixed;inset:0}canvas{width:100%;height:100%}.texto-cuento,.mano-cuento,.sigue-cuento{display:none!important}</style><div id=l></div>'); } if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(readFileSync(f)); }).listen(0);
const b = await chromium.launch(), cola = [...es];
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let x; (x = cola.shift());) {
    const [i, t, nombre] = x.split(':').map((v, k) => (k < 2 ? Number(v) : v)), p = await b.newPage({ viewport: { width: 960, height: 640 } });
    p.on('pageerror', (e) => console.log(i, e.message)); await p.goto(`http://localhost:${sv.address().port}/v`);
    const pagina = await p.evaluate(async ([id, n]) => {
      const { crearMotor } = await import('/ui/cuentos/motor.js'), C = await import('/core/cuentos.js'), c = C.cuentoPorId(id), { ESCENAS } = await c.modulo(), [e, f] = ESCENAS[n - 1], base = `/cuentos/${id}/`;
      const m = window.m = crearMotor({ raiz: document.getElementById('l'), url: (k) => `${base}${k}.webp`, cajas: await (await fetch(`${base}${c.cajas || 'cajas.json'}`)).json(), frases: C.frasesDe(c), voz: async () => null, volumen: 0, efectos: false }); m.prisa(4); m.fijaCamara(...e.camara); m.cuenta(e, f); return C.archivoPagina(c, n);
    }, [id, i]);
    await p.waitForFunction((s) => window.m.e.A >= s, t, { timeout: 80000, polling: 30 });
    const foto = (await p.screenshot()).toString('base64');
    const web = await p.evaluate(async (f) => { const im = new Image(); im.src = `data:image/png;base64,${f}`; await im.decode(); const c = document.createElement('canvas'); c.width = 480; c.height = 320; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 480, 320); return c.toDataURL('image/webp', 0.82).split(',')[1]; }, foto);
    writeFileSync(path.join(sale, `${nombre || pagina}.webp`), Buffer.from(web, 'base64')); await p.close();
  }
}));
await b.close(); sv.close();
