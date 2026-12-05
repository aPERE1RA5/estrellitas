// Genera las ilustraciones que sustituyen a los emojis: imagenes/emoji/<código>.svg (un archivo por emoji
// que usa la app), su índice (indice.json) y LICENCIAS.md. Así la app se ve igual en cualquier tablet y no
// depende de las fuentes del sistema. La app NO descarga nada de internet: todo se guarda en el repositorio.
//
//   npm install --no-save @iconify-json/fluent-emoji @iconify-json/twemoji @iconify-json/noto svgo
//   node tools/generar-ilustraciones.mjs                      (estilo por defecto: fluent-emoji, «con relieve»)
//   node tools/generar-ilustraciones.mjs --estilo twemoji     (otro estilo)
//   node tools/generar-ilustraciones.mjs --modulos /ruta/a/node_modules   (si se instalaron en otra carpeta)
//
// Estilos disponibles (todos con licencia que permite usarlos en la app):
//   fluent-emoji (MIT, con relieve) · fluent-emoji-flat (MIT, plano) · twemoji (CC BY 4.0) · noto (Apache 2.0) · openmoji (CC BY-SA 4.0)
// Hay que volver a ejecutarlo cuando se añade un emoji nuevo al contenido (la prueba «comprobar» avisa si falta alguno).
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { RAIZ, listar } from './comun.mjs';
import { EMOJI, claveEmoji } from '../core/emoji.js';

const argumento = (nombre, defecto) => {
  const i = process.argv.indexOf(`--${nombre}`);
  return i >= 0 ? process.argv[i + 1] : defecto;
};
const estilo = argumento('estilo', 'fluent-emoji');
const modulos = path.resolve(argumento('modulos', path.join(RAIZ, 'node_modules')));
// Los estilos de repuesto cubren los (pocos) emojis que el estilo elegido no tiene.
const respaldo = ['twemoji', 'noto'].filter((s) => s !== estilo);
const requerir = createRequire(path.join(path.dirname(modulos), 'x.js'));
const leer = async (set, archivo) => JSON.parse(await readFile(requerir.resolve(`@iconify-json/${set}/${archivo}`), 'utf8'));

// Parejas de nombres que cambian entre colecciones.
const ALIAS = { family: ['family-man-woman-boy'], fairy: ['person-fairy', 'woman-fairy'] };

// 1. Qué emojis usa la app
const archivos = (await Promise.all(['content', 'games', 'ui', 'core', 'styles', 'app.js', 'index.html'].map(listar))).flat()
  .filter((f) => /\.(json|js|css|html)$/.test(f) && !f.includes('imagenes/'));
const usados = new Set();
for (const f of archivos) for (const m of (await readFile(path.join(RAIZ, f), 'utf8')).matchAll(EMOJI)) usados.add(m[0]);

// 2. Colecciones y nombres (twemoji y noto traen la lista código → nombre)
const conjuntos = {};
for (const s of [estilo, ...respaldo]) {
  try {
    conjuntos[s] = { iconos: (await leer(s, 'icons.json')), info: await leer(s, 'info.json') };
  } catch {
    if (s === estilo) {
      console.error(`✖ No encuentro @iconify-json/${s}. Instálalo con:  npm install --no-save @iconify-json/${estilo} @iconify-json/twemoji @iconify-json/noto svgo`);
      process.exit(1);
    }
  }
}
const nombres = {};
for (const s of ['twemoji', 'noto']) {
  try { Object.assign(nombres, await leer(s, 'chars.json')); } catch { /* no instalada */ }
}

let optimizar = null;
try {
  optimizar = (await import(requerir.resolve('svgo'))).optimize;
} catch {
  console.log('(svgo no está instalado: las ilustraciones no se comprimen)');
}

// 3. Escribir un SVG por emoji
const destino = path.join(RAIZ, 'imagenes', 'emoji');
await rm(destino, { recursive: true, force: true });
await mkdir(destino, { recursive: true });
const fuentes = {};
const faltan = [];
let bytes = 0;
for (const emoji of [...usados].sort()) {
  const clave = claveEmoji(emoji);
  // Algunas listas escriben los códigos con ceros delante (0031-20e3 para la tecla 1).
  const nombre = nombres[clave] ?? nombres[clave.split('-').map((h) => h.padStart(4, '0')).join('-')];
  let hallado = null;
  for (const s of Object.keys(conjuntos)) {
    for (const candidato of nombre ? [nombre, ...(ALIAS[nombre] || [])] : []) {
      const ic = conjuntos[s].iconos.icons[candidato];
      if (ic) { hallado = { s, ic, set: conjuntos[s].iconos }; break; }
    }
    if (hallado) break;
  }
  if (!hallado) { faltan.push(emoji); continue; }
  const ancho = hallado.ic.width ?? hallado.set.width ?? 32;
  const alto = hallado.ic.height ?? hallado.set.height ?? 32;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}">${hallado.ic.body}</svg>`;
  if (optimizar) {
    svg = optimizar(svg, { multipass: true, floatPrecision: 2, plugins: ['preset-default'] }).data;
  }
  await writeFile(path.join(destino, `${clave}.svg`), svg);
  fuentes[clave] = hallado.s;
  bytes += svg.length;
}

// 4. Índice y licencias
const usadas = [...new Set(Object.values(fuentes))];
const creditos = usadas.map((s) => {
  const i = conjuntos[s].info;
  return { id: s, nombre: i.name, autor: i.author?.name, licencia: i.license?.title, url: i.license?.url, cuantos: Object.values(fuentes).filter((x) => x === s).length };
});
await writeFile(path.join(destino, 'indice.json'), JSON.stringify({ estilo, claves: Object.keys(fuentes).sort(), fuentes, creditos }, null, 1) + '\n');

const textoMIT = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;
const lineas = ['# Licencias de las ilustraciones', '',
  'Las ilustraciones de `imagenes/emoji/` (los dibujos que sustituyen a los emojis) no son propias: proceden de colecciones libres',
  'y se incluyen en el repositorio, sin descargarse de internet cuando se usa la app. Las generó `tools/generar-ilustraciones.mjs`.', ''];
for (const c of creditos) {
  lineas.push(`## ${c.nombre} (${c.cuantos} ilustraciones)`, '', `- Autoría: ${c.autor}`, `- Licencia: ${c.licencia} (${c.url})`, '');
  if (c.id.startsWith('fluent')) lineas.push('```', 'MIT License', '', `Copyright (c) ${c.autor}`, '', textoMIT, '```', '');
  if (c.id === 'twemoji') lineas.push('Los gráficos de Twemoji son © Twitter, Inc. y otros colaboradores, y se usan bajo la licencia CC BY 4.0.', '');
  if (c.id === 'noto') lineas.push('Noto Emoji es © Google Inc., y se usa bajo la licencia Apache 2.0.', '');
}
await writeFile(path.join(RAIZ, 'LICENCIAS.md'), lineas.join('\n'));

// 5. Optimizar el peso con SVGO (si está disponible en --modulos): evita olvidarse y subir 300 KB de más.
try {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, [path.join(RAIZ, 'tools/optimizar-svg.mjs'), '--modulos', modulos], { stdio: 'inherit' });
} catch { console.log('ℹ SVGO no está disponible: ejecuta tools/optimizar-svg.mjs --modulos <carpeta> para reducir el peso.'); }

console.log(`✔ ${Object.keys(fuentes).length} ilustraciones de «${estilo}» (${(bytes / 1024).toFixed(0)} KB) en imagenes/emoji/`);
for (const c of creditos) console.log(`  ${c.nombre}: ${c.cuantos} (${c.licencia})`);
const deRespaldo = Object.entries(fuentes).filter(([, set]) => set !== estilo).map(([clave, set]) => `${clave} (${set})`);
if (deRespaldo.length) console.log(`  De otra colección por no existir en «${estilo}»: ${deRespaldo.join(', ')}`);
if (faltan.length) console.log(`⚠ Sin ilustración (seguirán como emoji de texto): ${faltan.join(' ')}`);
