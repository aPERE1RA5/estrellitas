// Añade a imagenes/emoji/ SOLO las ilustraciones que faltan (las que ya hay no se tocan; generar-ilustraciones.mjs las rehace todas).
//   node tools/anadir-ilustraciones.mjs <carpeta con node_modules/@iconify-json y svgo>
import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { EMOJI, claveEmoji } from '../core/emoji.js';
import { RAIZ } from './comun.mjs';

const pide = createRequire(path.resolve(process.argv[2] || '.', 'x.js'));
const leer = async (s, f) => JSON.parse(await readFile(pide.resolve(`@iconify-json/${s}/${f}`), 'utf8'));
const { optimize } = await import(pide.resolve('svgo'));
const destino = path.join(RAIZ, 'imagenes', 'emoji');
const indice = JSON.parse(await readFile(path.join(destino, 'indice.json'), 'utf8'));
const listar = async (d) => (await readdir(path.join(RAIZ, d), { recursive: true })).map((f) => path.join(d, f));
const archivos = [...(await Promise.all(['content', 'games', 'ui', 'core', 'styles'].map(listar))).flat(), 'app.js'].filter((f) => /\.(json|js|css)$/.test(f));
const usados = new Set();
for (const f of archivos) for (const m of (await readFile(path.join(RAIZ, f), 'utf8')).matchAll(EMOJI)) usados.add(m[0]);
const nombres = { ...(await leer('twemoji', 'chars.json')), ...(await leer('noto', 'chars.json')) };
const colecciones = {};
for (const s of ['fluent-emoji', 'twemoji']) colecciones[s] = await leer(s, 'icons.json');
for (const e of usados) {
  const clave = claveEmoji(e);
  if (indice.claves.includes(clave)) continue;
  const s = Object.keys(colecciones).find((x) => colecciones[x].icons[nombres[clave]]);
  if (!s) { console.log('✖ sin dibujo:', e, clave, nombres[clave]); continue; }
  const c = colecciones[s];
  const ic = c.icons[nombres[clave]];
  const [w, h] = [ic.width ?? c.width ?? 32, ic.height ?? c.height ?? 32];
  await writeFile(path.join(destino, `${clave}.svg`), optimize(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${ic.body}</svg>`, { multipass: true, floatPrecision: 2, plugins: ['preset-default'] }).data);
  indice.claves.push(clave);
  indice.fuentes[clave] = s;
  const credito = indice.creditos.find((x) => x.id === s);
  if (credito) credito.cuantos++;
  console.log('✔', e, clave, s);
}
indice.claves.sort();
await writeFile(path.join(destino, 'indice.json'), JSON.stringify(indice, null, 1) + '\n');
