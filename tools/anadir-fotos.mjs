// Añade al repositorio fotos que sustituyen a dibujos en toda la app (imagenes/fotos/).
//
//   node tools/anadir-fotos.mjs <carpeta-o-fotos…>      (necesita ImageMagick: «convert» o «magick»)
//   node tools/anadir-fotos.mjs --quitar gato            (vuelve a usar la ilustración)
//
// El nombre de cada archivo dice qué dibujo sustituye: «gato.jpg», «la fresa.png», «corona.webp»
// (la palabra del contenido, con o sin artículo y tildes), o el propio emoji / su código («1f431.jpg»).
// Cada foto se recorta en cuadrado por el centro, se reduce a 512 px y se guarda en WebP.
//
// ⚠ El repositorio es PÚBLICO: solo fotos hechas por vosotros de cosas corrientes (juguetes, fruta,
// animales…), sin personas, sin datos de la casa y sin personajes con derechos de autor. Las fotos
// personales van en la tablet (Familia → Mis imágenes → Fotos para toda la app), no aquí.
import { readFile, writeFile, readdir, stat, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { RAIZ, cargarContenido } from './comun.mjs';
import { dibujosDelContenido, dibujoPorNombre } from '../core/imagenes.js';
import { EMOJI, claveEmoji } from '../core/emoji.js';

const CARPETA = path.join(RAIZ, 'imagenes', 'fotos');
const INDICE = path.join(CARPETA, 'indice.json');
const TAM = 512;

const args = process.argv.slice(2);
if (!args.length) {
  console.log('Uso: node tools/anadir-fotos.mjs <carpeta o fotos…>   |   --quitar <nombre>');
  process.exit(1);
}

const { asignaturas } = await cargarContenido();
const dibujos = dibujosDelContenido(asignaturas);
await mkdir(CARPETA, { recursive: true });
const indice = JSON.parse(await readFile(INDICE, 'utf8').catch(() => '{"fotos":{}}'));
indice.fotos ||= {};

/** Clave del dibujo para un nombre de archivo (palabra, emoji o código). */
function claveDe(nombre) {
  const base = path.basename(nombre).replace(/\.[^.]+$/, '');
  const emoji = base.match(EMOJI)?.[0];
  if (emoji) return claveEmoji(emoji);
  if (/^[0-9a-f]{4,6}(-[0-9a-f]{4,6})*$/.test(base)) return base;
  const d = dibujoPorNombre(dibujos, base);
  return d ? claveEmoji(d.emoji) : null;
}

if (args[0] === '--quitar') {
  for (const n of args.slice(1)) {
    const k = claveDe(n);
    if (!k || !indice.fotos[k]) { console.log(`✖ No hay foto para «${n}».`); continue; }
    await rm(path.join(CARPETA, indice.fotos[k]), { force: true });
    delete indice.fotos[k];
    console.log(`✔ Quitada la foto de «${n}».`);
  }
} else {
  const archivos = [];
  for (const a of args) {
    if ((await stat(a)).isDirectory()) for (const f of await readdir(a)) archivos.push(path.join(a, f));
    else archivos.push(a);
  }
  const convertir = (() => {
    for (const c of ['magick', 'convert']) {
      try { execFileSync(c, ['-version'], { stdio: 'ignore' }); return c; } catch { /* probar el siguiente */ }
    }
    console.error('✖ Hace falta ImageMagick (convert o magick).');
    process.exit(1);
  })();
  for (const f of archivos.filter((f) => /\.(jpe?g|png|webp|heic|gif)$/i.test(f))) {
    const k = claveDe(f);
    if (!k) { console.log(`❔ ${path.basename(f)}: no sé qué dibujo es (cámbiale el nombre por la palabra del contenido).`); continue; }
    const destino = `${k}.webp`;
    execFileSync(convertir, [f, '-auto-orient', '-strip', '-resize', `${TAM}x${TAM}^`, '-gravity', 'center',
      '-extent', `${TAM}x${TAM}`, '-quality', '80', path.join(CARPETA, destino)]);
    indice.fotos[k] = destino;
    const d = dibujos.find((x) => claveEmoji(x.emoji) === k);
    console.log(`✔ ${path.basename(f)} → ${d ? `${d.emoji} ${d.nombre}` : k}`);
  }
}

indice.fotos = Object.fromEntries(Object.entries(indice.fotos).sort());
await writeFile(INDICE, `${JSON.stringify(indice, null, 2)}\n`);
console.log(`${Object.keys(indice.fotos).length} foto(s) en imagenes/fotos/.`);
