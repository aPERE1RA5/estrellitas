// Lo poco de Hansel y Gretel que no sale de una hoja: el hilo de luz, el halo, el farol suelto y el lienzo de la niebla. Se pasa después de hansel.py.
// Uso (desde la raíz): node tools/cuentos/hansel-luces.mjs   → cuentos/hansel/o-*.webp y sus sitios en cajas.json.
import { chromium } from 'playwright'; import { readFileSync, writeFileSync } from 'node:fs';
const D = 'cuentos/hansel/', L = '#4a2f1c', T = 'stroke-linejoin="round" stroke-linecap="round"';
const COSAS = {
  'o-luz': [128, 32, '<defs><linearGradient id="l" x2="0" y2="1"><stop stop-color="#cfe4ff" stop-opacity="0"/><stop offset=".5" stop-color="#f4f9ff"/><stop offset="1" stop-color="#cfe4ff" stop-opacity="0"/></linearGradient></defs><linearGradient id="m"><stop stop-color="#000"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="k"><rect width="128" height="32" fill="url(#m)"/></mask><rect width="128" height="32" fill="url(#l)" mask="url(#k)"/>'],
  'o-halo': [96, 96, '<radialGradient id="h"><stop stop-color="#eaf4ff" stop-opacity=".9"/><stop offset=".45" stop-color="#bcd8ff" stop-opacity=".35"/><stop offset="1" stop-color="#bcd8ff" stop-opacity="0"/></radialGradient><rect width="96" height="96" fill="url(#h)"/>'],
};
const b = await chromium.launch(), p = await b.newPage(), cajas = JSON.parse(readFileSync(`${D}cajas.json`));
const web = (src, [x, y, w, h], ancho, mano = false) => p.evaluate(async ([src, x, y, w, h, a, mano]) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = a; c.height = Math.round(a * h / w); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; if (mano) { g.beginPath(); [[78, 50], [148, 50], [154, 92], [170, 108], [203, 110], [219, 298], [188, 328], [196, 390], [40, 390], [50, 328], [20, 298], [38, 138], [72, 132], [78, 96]].forEach(([u, v]) => g.lineTo((u - 4) / 216 * a, (v - 4) / 412 * c.height)); g.clip(); } g.drawImage(i, x, y, w, h, 0, 0, c.width, c.height); return [c.toDataURL('image/webp', 0.88).split(',')[1], c.width, c.height]; }, [src, x, y, w, h, ancho, mano]);
const pon = (n, [d, w, h]) => { writeFileSync(`${D}${n}.webp`, Buffer.from(d, 'base64')); cajas[n] = [0, 0, w, h]; };
for (const [n, [w, h, dentro]] of Object.entries(COSAS)) pon(n, await web(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${dentro}</svg>`)}`, [0, 0, w, h], w));
{ // el farol, sacado de la mano de Gretel
  const [, , w, h] = cajas['g-farol']; const r = [0.735, 0.14, 0.265, 0.315]; pon('o-farol', await web(`data:image/webp;base64,${readFileSync(`${D}g-farol.webp`).toString('base64')}`, [r[0] * w, r[1] * h, r[2] * w, r[3] * h], Math.round(r[2] * w), true));
}
pon('o-niebla', await web('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"/>', [0, 0, 8, 8], 8)); // el lienzo de la niebla de la escena 5: lo pinta la app
writeFileSync(`${D}cajas.json`, `${JSON.stringify(cajas)}\n`); await b.close(); console.log('hecho');
