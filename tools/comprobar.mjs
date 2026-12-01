// Comprueba que el contenido y el código están bien antes de publicar.
//   node tools/comprobar.mjs
// Sale con error (código 1) si encuentra problemas graves.
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { RAIZ, PUBLICOS, listar, existe, cargarContenido } from './comun.mjs';
import { JUEGOS, juegosDe } from '../games/indice.js';
import { modoValido } from '../games/elegir.js';
import { todasLasFrases, idAudio } from '../core/frases.js';
import { huecos } from '../core/imagenes.js';

const errores = [];
const avisos = [];
const error = (m) => errores.push(m);
const aviso = (m) => avisos.push(m);

// 1. Contenido
const { cursos, asignaturas, comun } = await cargarContenido().catch((e) => {
  console.error('✖ No se pudo leer el contenido (¿falta un archivo del índice o hay un JSON mal escrito?):', e.message);
  process.exit(1);
});

// Cursos: ids únicos y cada archivo de asignatura listado en el índice.
const idsCursos = new Set();
for (const c of cursos) {
  if (!/^[a-z0-9-]+$/.test(c.id)) error(`content/indice.json: el id de curso "${c.id}" solo puede tener minúsculas, números y guiones.`);
  if (idsCursos.has(c.id)) error(`content/indice.json: curso repetido "${c.id}".`);
  idsCursos.add(c.id);
  if (!c.titulo) error(`content/indice.json: el curso "${c.id}" no tiene "titulo".`);
}
const ids = asignaturas.map((a) => a.id);
for (const entrada of await readdir(path.join(RAIZ, 'content'), { withFileTypes: true })) {
  if (entrada.isFile() && entrada.name.endsWith('.json') && !['indice.json', 'comun.json'].includes(entrada.name)) {
    error(`content/${entrada.name}: las asignaturas van dentro de la carpeta de su curso (content/<curso>/).`);
  }
  if (!entrada.isDirectory()) continue;
  if (!idsCursos.has(entrada.name)) { aviso(`content/${entrada.name}/ no es un curso de content/indice.json.`); continue; }
  const curso = cursos.find((c) => c.id === entrada.name);
  for (const f of await readdir(path.join(RAIZ, 'content', entrada.name))) {
    if (f.endsWith('.json') && !curso.asignaturas.includes(f.slice(0, -5))) {
      aviso(`content/${entrada.name}/${f} no está en content/indice.json (no se mostrará).`);
    }
  }
}
// El progreso se guarda como "<asignatura>/<item>": el id de asignatura no se puede repetir en dos cursos.
const repetidos = ids.filter((id, i) => ids.indexOf(id) !== i);
for (const id of new Set(repetidos)) error(`La asignatura "${id}" está en más de un curso: los ids deben ser únicos en todos los cursos.`);

for (const k of ['acierto', 'aciertoTarde', 'casi', 'pista', 'fin', 'bienvenida', 'repaso', 'dormir']) {
  if (!comun[k]) error(`content/comun.json: falta "${k}".`);
}

const idsJuegos = new Set(JUEGOS.map((j) => j.id));
for (const a of asignaturas) {
  const donde = `content/${a.curso}/${a.id}.json`;
  if (!cursos.find((c) => c.id === a.curso).asignaturas.includes(a.id)) error(`${donde}: el "id" no coincide con el nombre del archivo.`);
  if (!/^[a-z0-9-]+$/.test(a.id || '')) error(`${donde}: el "id" solo puede tener minúsculas, números y guiones.`);
  if (!a.titulo) error(`${donde}: falta "titulo".`);
  if (!['activa', 'preparada'].includes(a.estado)) error(`${donde}: "estado" debe ser "activa" o "preparada".`);
  const vistos = new Set();
  for (const it of a.items) {
    if (!it.id) error(`${donde}: hay un ítem sin "id".`);
    else if (it.id.includes('/')) error(`${donde}: el ítem "${it.id}" no puede llevar "/".`);
    if (vistos.has(it.id)) error(`${donde}: ítem repetido "${it.id}".`);
    vistos.add(it.id);
    if (!it.decir) aviso(`${donde}: el ítem "${it.id}" no tiene "decir".`);
  }
  for (const j of a.juegos || []) if (!idsJuegos.has(j)) error(`${donde}: juego desconocido "${j}".`);
  for (const m of a.elegir?.modos || []) {
    if (!m.decir || !m.opcion) error(`${donde}: el modo "${m.id}" necesita "decir" y "opcion".`);
    else if (a.items.filter((it) => modoValido(m, it)).length < 2) aviso(`${donde}: el modo "${m.id}" no sirve para al menos 2 ítems.`);
  }
  // Un juego listado en la asignatura pero que no puede jugarse suele ser una configuración que falta o está mal.
  for (const j of JUEGOS) {
    if (a.estado === 'activa' && j.disponible && (a.juegos || []).includes(j.id) && !j.admite(a)) {
      aviso(`${donde}: lista el juego «${j.id}», pero no se puede jugar (¿falta su configuración o hay pocos ítems?).`);
    }
  }
  for (const o of a.contar?.objetos || []) {
    if (!o.emoji || !o.uno || !o.varios) error(`${donde}: cada objeto de «contar» necesita «emoji», «uno» y «varios».`);
  }
  if (a.memoria && (!a.memoria.a || !a.memoria.b)) error(`${donde}: «memoria» necesita «a» y «b» (qué se ve en cada carta).`);
  if (a.estado === 'activa' && !juegosDe(a).length) error(`${donde}: está activa pero ningún juego disponible la admite.`);
}

// 2. Frases: dos textos distintos no deben dar el mismo nombre de archivo.
const porId = new Map();
for (const a of asignaturas) {
  for (const j of JUEGOS) {
    if (!j.frases || !(a.juegos || []).includes(j.id)) continue;
    for (const t of j.frases(a)) {
      const id = idAudio(t);
      if (porId.has(id) && porId.get(id) !== t) aviso(`Las frases "${porId.get(id)}" y "${t}" comparten archivo ${id}.mp3.`);
      porId.set(id, t);
    }
  }
}
const frases = todasLasFrases(asignaturas, comun, JUEGOS);

// 2b. Huecos para dibujos propios: cada clave debe ser única (si no, un dibujo saldría en dos sitios).
for (const a of asignaturas) {
  const vistas = new Set();
  for (const h of huecos(a)) {
    if (vistas.has(h.clave)) aviso(`content/${a.curso}/${a.id}.json: dos ejemplos comparten el hueco de imagen "${h.clave}" (usa palabras distintas).`);
    vistas.add(h.clave);
  }
}

// 3. Código: que todos los imports relativos existan.
const archivos = (await Promise.all(PUBLICOS.map(listar))).flat();
for (const f of archivos.filter((f) => f.endsWith('.js'))) {
  const codigo = await readFile(path.join(RAIZ, f), 'utf8');
  for (const [, ruta] of codigo.matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const destino = path.posix.normalize(path.posix.join(path.posix.dirname(f), ruta));
    if (!(await existe(destino))) error(`${f}: importa "${ruta}", que no existe.`);
  }
}
for (const f of ['icons/icono-192.png', 'icons/icono-512.png', 'icons/icono-maskable-512.png']) {
  if (!(await existe(f))) error(`Falta ${f} (node tools/generar-iconos.mjs).`);
}

// Resultado
for (const a of avisos) console.log('⚠', a);
for (const e of errores) console.log('✖', e);
console.log(`\n${cursos.length} cursos, ${asignaturas.length} asignaturas (${asignaturas.filter((a) => a.estado === 'activa').length} activas), ${frases.length} frases, ${archivos.length} archivos.`);
if (errores.length) {
  console.log(`✖ ${errores.length} error(es).`);
  process.exit(1);
}
console.log('✔ Todo correcto.');
