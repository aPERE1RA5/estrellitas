// Junta la prueba del pulpo gigante en un solo HTML. Uso: node tools/reino/monta-pulpo.mjs <dibujos/barco> <dibujos/pulpo> <salida.html>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import path from 'node:path';
const [bar, pul, sale] = process.argv.slice(2), lee = (f) => readFileSync(path.join(import.meta.dirname, f), 'utf8');
const D = Object.fromEntries([bar, pul].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.webp')).map((f) => [f.slice(0, -5), `data:image/webp;base64,${readFileSync(path.join(d, f)).toString('base64')}`])));
const M = { ...JSON.parse(readFileSync(path.join(bar, 'barco.json'))), bin: readFileSync(path.join(bar, 'barco.bin')).toString('base64') };
writeFileSync(sale, lee('pulpo.html').replace('%ESTILO%', () => lee('barco.html').match(/<style>([\s\S]*?)<\/style>/)[1]).replace('%DATOS%', () => JSON.stringify(D)).replace('%MODELO%', () => JSON.stringify(M)).replace('%PULPO%', () => readFileSync(path.join(pul, 'pulpo.json'), 'utf8')).replace('%CODIGO%', () => lee('barco.js') + lee('tentaculos.js'))); console.log(sale, Math.round(readFileSync(sale).length / 1024), 'KB');
