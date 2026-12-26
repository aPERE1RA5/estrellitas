// Junta la prueba del barco en 3D en un solo HTML. Uso: node tools/reino/monta-barco.mjs <dibujos/barco> <salida.html>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import path from 'node:path';
const [img, sale] = process.argv.slice(2), lee = (f) => readFileSync(path.join(import.meta.dirname, f), 'utf8');
const D = Object.fromEntries(readdirSync(img).filter((f) => f.endsWith('.webp')).map((f) => [f.slice(0, -5), `data:image/webp;base64,${readFileSync(path.join(img, f)).toString('base64')}`]));
const M = { ...JSON.parse(readFileSync(path.join(img, 'barco.json'))), bin: readFileSync(path.join(img, 'barco.bin')).toString('base64') };
writeFileSync(sale, lee('barco.html').replace('%DATOS%', () => JSON.stringify(D)).replace('%MODELO%', () => JSON.stringify(M)).replace('%CODIGO%', () => lee('barco.js'))); console.log(sale, Math.round(readFileSync(sale).length / 1024), 'KB');
