// Lista todas las frases que dice la app y su nombre de archivo de audio.
//   node tools/listar-frases.mjs            (lista en pantalla)
//   node tools/listar-frases.mjs --faltan   (solo las que aún no tienen grabación)
import { cargarContenido, grabaciones, frasesSueltas } from './comun.mjs';
import { cargarJuegos } from '../games/indice.js';
const JUEGOS = await cargarJuegos();
import { frasesAprende } from '../core/lecciones.js';
import { todasLasFrases } from '../core/frases.js';

const { asignaturas, comun } = await cargarContenido();
const hay = new Set(await grabaciones());
const soloFaltan = process.argv.includes('--faltan');
let origen = null;
for (const f of todasLasFrases(asignaturas, comun, JUEGOS, [frasesAprende], await frasesSueltas(asignaturas, comun))) {
  if (soloFaltan && hay.has(f.id)) continue;
  if (f.origen !== origen) console.log(`\n## ${(origen = f.origen)}`);
  console.log(`${hay.has(f.id) ? '✅' : '⬜'} audio/${f.id}.mp3  →  "${f.texto}"${f.idioma !== 'es-ES' ? `  [${f.idioma}]` : ''}`);
}
