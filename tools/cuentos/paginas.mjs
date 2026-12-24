// Miniaturas de «elegir página» (pag-<n>.webp): cada escena ya montada, en el segundo que se diga (que se reconozca y no asuste).
// Uso: node paginas.mjs <html de monta.mjs> <salida> <escena:segundo> ...   Caperucita: 1:4 2:12 3:14 4:16 5:14 6:2 7:18 8:13 9:30 10:20; Los tres cerditos: 1:6 2:50 3:34 4:60 5:44 6:8 7:10 8:45 9:56 10:72; El gato con botas: 1:9 2:45 3:35 4:14 5:22 6:12 7:12 8:12 9:5 10:44
import { writeFileSync } from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const [html, sale, ...es] = process.argv.slice(2), b = await chromium.launch();
await Promise.all(es.map(async (x) => {
  const [i, t] = x.split(':').map(Number), p = await b.newPage({ viewport: { width: 960, height: 640 } });
  p.on('pageerror', (e) => console.log(i, e.message));
  await p.goto(`file://${path.resolve(html)}`);
  await p.addStyleTag({ content: '.texto-cuento,.mano-cuento,.sigue-cuento,#pau,#ini{display:none!important}' });
  await p.evaluate((n) => { const [e, f] = ESCENAS[n - 1], m = crearMotor({ raiz: document.getElementById('caja'), url: (k) => DATOS.f[k], cajas: DATOS.cajas, frases: DATOS.frases, voz: async () => null }); window.m = m; m.prisa(4); m.fijaCamara(...e.camara); m.cuenta(e, f); }, i);
  await p.waitForFunction((s) => window.m.e.A >= s, t, { timeout: 80000, polling: 30 });
  const foto = (await p.screenshot()).toString('base64');
  const web = await p.evaluate(async (f) => { const im = new Image(); im.src = `data:image/png;base64,${f}`; await im.decode(); const c = document.createElement('canvas'); c.width = 480; c.height = 320; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 480, 320); return c.toDataURL('image/webp', 0.82).split(',')[1]; }, foto);
  writeFileSync(path.join(sale, `pag-${i}.webp`), Buffer.from(web, 'base64'));
  await p.close();
}));
await b.close();
