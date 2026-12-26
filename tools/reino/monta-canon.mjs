// Junta la prueba del cañón en un solo HTML. Uso: node tools/reino/monta-canon.mjs <dibujos> <dibujos de ella> <voces> <salida.html>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { sonesPara } from './sones.mjs';
const [img, ella, voz, sale] = process.argv.slice(2), lee = (f) => readFileSync(path.join(import.meta.dirname, f), 'utf8');
const junta = (d, ext, mime) => readdirSync(d).filter((f) => f.endsWith(ext)).map((f) => [f.slice(0, -ext.length), `data:${mime};base64,${readFileSync(path.join(d, f)).toString('base64')}`]);
const D = Object.fromEntries([...junta(img, '.webp', 'image/webp'), ...junta(ella, '.webp', 'image/webp')]), V = Object.fromEntries(junta(voz, '.mp3', 'audio/mpeg'));
writeFileSync(sale, lee('canon.html').replace('%DATOS%', () => JSON.stringify(D)).replace('%VOZ%', () => JSON.stringify(V)).replace('%CODIGO%', () => `${sonesPara(lee('canon.js'))}\n${lee('canon.js')}`)); console.log(sale, Math.round(readFileSync(sale).length / 1024), 'KB');
