// Junta la prueba de Marrajo en un solo HTML. Uso: node tools/reino/monta-marrajo.mjs <dibujos> <salida.html>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import path from 'node:path';
const [img, sale] = process.argv.slice(2), lee = (f) => readFileSync(path.join(import.meta.dirname, f), 'utf8');
const D = Object.fromEntries(readdirSync(img).filter((f) => f.endsWith('.webp')).map((f) => [f.slice(0, -5), `data:image/webp;base64,${readFileSync(path.join(img, f)).toString('base64')}`]));
writeFileSync(sale, lee('marrajo.html').replace('%DATOS%', () => JSON.stringify(D)).replace('%MALLA%', () => readFileSync(path.join(img, 'marrajo.json'), 'utf8')).replace('%CODIGO%', () => lee('marrajo.js'))); console.log(sale, Math.round(readFileSync(sale).length / 1024), 'KB');
