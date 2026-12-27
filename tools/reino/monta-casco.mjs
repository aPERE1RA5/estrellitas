// Junta la prueba del casco en 3D en un solo HTML. Uso: node tools/reino/monta-casco.mjs <dibujos/casco> <salida.html> [carpeta con cara.webp y risa.webp, nunca del repositorio]
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import path from 'node:path';
const [img, sale, ella] = process.argv.slice(2), lee = (f) => readFileSync(path.join(import.meta.dirname, f), 'utf8'), D = {};
for (const c of [img, ella].filter(Boolean)) for (const f of readdirSync(c).filter((f) => f.endsWith('.webp'))) D[f.slice(0, -5)] = `data:image/webp;base64,${readFileSync(path.join(c, f)).toString('base64')}`;
const M = { ...JSON.parse(readFileSync(path.join(img, 'casco.json'))), bin: readFileSync(path.join(img, 'casco.bin')).toString('base64') };
writeFileSync(sale, lee('casco.html').replace('%DATOS%', () => JSON.stringify(D)).replace('%MODELO%', () => JSON.stringify(M)).replace('%CODIGO%', () => lee('casco.js'))); console.log(sale, Math.round(readFileSync(sale).length / 1024), 'KB');
