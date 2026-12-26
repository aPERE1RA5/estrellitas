// Junta la prueba de Marrajo en un solo HTML. Uso: node tools/reino/monta-marrajo.mjs <dibujos> <salida.html> [anda]
// Con «anda» sale la prueba de andar: como antes, o con movimientos grabados de personas (pasos.json, de movimiento.py).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { sonesPara } from './sones.mjs';
const [img, sale, anda] = process.argv.slice(2), lee = (f) => readFileSync(path.join(import.meta.dirname, f), 'utf8');
const D = Object.fromEntries(readdirSync(img).filter((f) => f.endsWith('.webp')).map((f) => [f.slice(0, -5), `data:image/webp;base64,${readFileSync(path.join(img, f)).toString('base64')}`]));
let html = lee('marrajo.html');
if (anda) {
  const boton = ([h, i, t]) => `<button data-h="${h}"><b>${i}</b>${t}</button>`;
  html = html.replace(/<div id="mandos">.*?<\/div>/, `<div id="mandos">${[['antes', '🚶', 'Como antes'], ['pesado', '🐘', '1. Pesado'], ['cojo', '🦵', '2. Cojo'], ['chulo', '🦚', '3. Chulo'], ['luna', '🌙', 'Luna']].map(boton).join('')}</div>`)
    .replace(/<p>.*?<\/p>/, '<p>Marrajo viene andando hacia ti. Los botones cambian su manera de andar. Donde pones el dedo, cambia la luna.</p>')
    .replace('</style>', '#mandos button.puesto{background:#ffd86b;color:#12233a;border-color:#fff}@media (max-aspect-ratio:1/1){#mandos{grid-template-columns:repeat(5,84px)}}</style>');
}
writeFileSync(sale, html.replace('%DATOS%', () => JSON.stringify(D)).replace('%MALLA%', () => `${readFileSync(path.join(img, 'marrajo.json'), 'utf8')},PASOS=${anda ? readFileSync(path.join(img, 'pasos.json'), 'utf8') : 'null'}`).replace('%CODIGO%', () => `${sonesPara(lee('marrajo.js'))}\n${lee('marrajo-anda.js')}${lee('marrajo.js')}`)); console.log(sale, Math.round(readFileSync(sale).length / 1024), 'KB');
