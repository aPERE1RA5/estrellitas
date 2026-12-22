// Genera las grabaciones (audio/<id>.mp3) de todas las frases en español con una voz de Piper, en tu ordenador.
//
//   node tools/generar-voces.mjs --voz es_ES-davefx-medium --prueba 5   (solo 5 frases para oír cómo suena)
//   node tools/generar-voces.mjs --voz es_ES-davefx-medium              (todas las que faltan)
//
// Hace falta tener instalados Piper (pip install piper-tts) y ffmpeg (para pasar a mp3). Pasos en docs/VOCES-PIPER.md.
// Opciones:
//   --voz <nombre>            voz de Piper ya descargada (por defecto la busca en la carpeta «voces» del proyecto)
//   --datos <carpeta>         carpeta donde están las voces descargadas (por defecto: voces)
//   --prueba N                genera solo N frases
//   --todas                   regenera también las que ya existen (por defecto solo las que faltan)
//   --hablante N              número de hablante si la voz tiene varios (es_ES-sharvard-medium: 0 = hombre, 1 = mujer)
//   --piper "<comando>"       cómo se llama a Piper (por defecto: python -m piper)
//   --seco                    no genera nada: solo dice cuántas frases faltan
// Las frases en otros idiomas (inglés) se saltan: se siguen diciendo con la voz del navegador.
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { RAIZ, cargarContenido, frasesSueltas } from './comun.mjs';
import { cargarJuegos } from '../games/indice.js';
const JUEGOS = await cargarJuegos();
import { frasesAprende } from '../core/lecciones.js';
import { todasLasFrases } from '../core/frases.js';

const arg = (nombre, defecto) => {
  const i = process.argv.indexOf(`--${nombre}`);
  return i < 0 ? defecto : (process.argv[i + 1]?.startsWith('--') || process.argv[i + 1] == null ? true : process.argv[i + 1]);
};
const voz = arg('voz');
const datos = String(arg('datos', 'voces'));
const limite = Number(arg('prueba', 0)) || Infinity;
const todas = !!arg('todas', false);
const seco = !!arg('seco', false);
const piper = String(arg('piper', 'python -m piper')).split(' ');
const hablante = arg('hablante', null);

const { asignaturas, comun } = await cargarContenido();
const existe = (f) => access(f).then(() => true, () => false);
const salida = path.join(RAIZ, 'audio');
await mkdir(salida, { recursive: true });

const pendientes = [];
for (const f of todasLasFrases(asignaturas, comun, JUEGOS, [frasesAprende], await frasesSueltas(asignaturas, comun))) {
  if (f.idioma && !f.idioma.startsWith('es')) continue;
  if (!todas && (await existe(path.join(salida, `${f.id}.mp3`)))) continue;
  pendientes.push(f);
}
const lista = pendientes.slice(0, limite);
console.log(`${pendientes.length} frases en español por generar${limite < Infinity ? ` (hoy: ${lista.length})` : ''}.`);
if (seco) process.exit(0);
if (!voz || voz === true) {
  console.error('✖ Falta --voz con el nombre de la voz (por ejemplo es_ES-davefx-medium). Pasos en docs/VOCES-PIPER.md.');
  process.exit(1);
}
if (!(await existe(path.join(datos, `${voz}.onnx`)))) {
  console.error(`✖ No encuentro la voz «${voz}» en la carpeta «${datos}». Descárgala con:  python -m piper.download_voices ${voz} --data-dir ${datos}`);
  process.exit(1);
}
if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0) {
  console.error('✖ No encuentro ffmpeg (hace falta para crear los mp3). Ver docs/VOCES-PIPER.md.');
  process.exit(1);
}

const tmp = await mkdtemp(path.join(tmpdir(), 'piper-'));
let hechas = 0;
for (const f of lista) {
  const wav = path.join(tmp, `${f.id}.wav`);
  const p = spawnSync(piper[0], [...piper.slice(1), '-m', voz, '--data-dir', datos, ...(hablante != null ? ['-s', String(hablante)] : []), '-f', wav, '--', f.texto.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/\s+/g, ' ').trim()], { encoding: 'utf8' });
  if (p.status !== 0) {
    console.error(`✖ Piper falló con «${f.texto}»:\n${p.stderr || p.error}`);
    process.exit(1);
  }
  const m = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '22050', '-b:a', '48k', path.join(salida, `${f.id}.mp3`)]);
  if (m.status !== 0) {
    console.error(`✖ ffmpeg falló con «${f.texto}»:\n${m.stderr}`);
    process.exit(1);
  }
  await rm(wav, { force: true });
  if (++hechas % 25 === 0 || hechas === lista.length) console.log(`  ${hechas}/${lista.length}`);
}
await rm(tmp, { recursive: true, force: true });
console.log(`✔ ${hechas} audios en audio/. Escúchalos y, si te gustan, súbelos con el resto del trabajo.`);
