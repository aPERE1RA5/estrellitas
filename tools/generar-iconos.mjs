// Genera los PNG de icons/ a partir de icons/icono.svg (solo hace falta si cambias el icono).
// Requiere Playwright:  npx playwright install chromium   y luego   node tools/generar-iconos.mjs
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const svg = await readFile(`${raiz}icons/icono.svg`, 'utf8');
const datos = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

const salidas = [
  { archivo: 'icono-192.png', tam: 192 },
  { archivo: 'icono-512.png', tam: 512 },
  { archivo: 'apple-touch-icon.png', tam: 180, fondo: '#6c5ce7', margen: 0 },
  // "maskable": el sistema puede recortar los bordes, así que se deja margen.
  { archivo: 'icono-maskable-512.png', tam: 512, fondo: '#6c5ce7', margen: 0.12 },
];

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
for (const { archivo, tam, fondo = 'transparent', margen = 0 } of salidas) {
  await pagina.setViewportSize({ width: tam, height: tam });
  const m = Math.round(tam * margen);
  await pagina.setContent(`<html><body style="margin:0;background:${fondo}">
    <img src="${datos}" style="display:block;width:${tam - 2 * m}px;height:${tam - 2 * m}px;margin:${m}px"></body></html>`);
  await pagina.screenshot({ path: `${raiz}icons/${archivo}`, omitBackground: fondo === 'transparent' });
  console.log('✔', archivo);
}
await navegador.close();
