// Comprueba que el contenido y el código están bien antes de publicar.
//   node tools/comprobar.mjs
// Sale con error (código 1) si encuentra problemas graves.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { RAIZ, PUBLICOS, listar, existe, cargarContenido, frasesSueltas, grabaciones } from './comun.mjs';
import { cargarJuegos, juegosDe, IDS_JUEGOS } from '../games/indice.js';
const JUEGOS = await cargarJuegos();
import { modoValido } from '../games/elegir.js';
import { todasLasFrases, idAudio } from '../core/frases.js';
import { frasesAprende, erroresLecciones } from '../core/lecciones.js';
import { huecos } from '../core/imagenes.js';
import { ABECEDARIO } from '../core/numeros.js';
import { EMOJI, claveEmoji } from '../core/emoji.js';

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

// Ids protegidos: el progreso se guarda como "<asignatura>/<item>". Ninguno de los ya publicados puede desaparecer ni cambiar de nombre.
// `tools/ids-protegidos.json` guarda los conocidos; `node tools/comprobar.mjs --fijar-ids` añade los nuevos (nunca quita ninguno).
{
  const RUTA_IDS = path.join(RAIZ, 'tools/ids-protegidos.json');
  const actuales = {};
  for (const a of asignaturas) actuales[a.id] = (a.items || []).map((i) => i.id).filter(Boolean);
  const guardados = JSON.parse(await readFile(RUTA_IDS, 'utf8').catch(() => '{}'));
  for (const [asig, items] of Object.entries(guardados)) {
    if (!actuales[asig]) { error(`Progreso en peligro: la asignatura "${asig}" ya no existe (si es intencionado, no la quites: déjala con "estado": "preparada").`); continue; }
    const faltan = items.filter((i) => !actuales[asig].includes(i));
    if (faltan.length) error(`Progreso en peligro: en "${asig}" faltan los ítems ${faltan.map((i) => `"${i}"`).join(', ')} (no cambies el id de un ítem existente; si ya no lo usas, déjalo).`);
  }
  const nuevos = Object.entries(actuales).flatMap(([asig, items]) => items.filter((i) => !(guardados[asig] || []).includes(i)).map((i) => `${asig}/${i}`)).concat(
    Object.keys(actuales).filter((asig) => !guardados[asig] && !actuales[asig].length));
  if (process.argv.includes('--fijar-ids')) {
    const unidos = { ...guardados };
    for (const [asig, items] of Object.entries(actuales)) unidos[asig] = [...new Set([...(guardados[asig] || []), ...items])];
    await writeFile(RUTA_IDS, JSON.stringify(unidos, null, 1) + '\n');
    console.log(`✔ tools/ids-protegidos.json actualizado (${Object.values(unidos).flat().length} ítems).`);
  } else if (nuevos.length) {
    aviso(`${nuevos.length} ítem(s) nuevo(s) sin proteger: ejecuta «node tools/comprobar.mjs --fijar-ids» y sube tools/ids-protegidos.json.`);
  }
}

// Palabras protegidas: el dibujo propio de la familia se guarda con la clave «asignatura/ítem/palabra del ejemplo».
// Si se cambia esa palabra, el dibujo deja de usarse sin avisar: por eso las ya publicadas no pueden cambiar ni desaparecer.
{
  const RUTA = path.join(RAIZ, 'tools/palabras-protegidas.json');
  const actuales = {};
  for (const a of asignaturas) {
    for (const it of a.items || []) {
      const palabras = (it.ejemplos || []).map((e) => e.palabra).filter(Boolean);
      if (palabras.length) actuales[`${a.id}/${it.id}`] = palabras;
    }
  }
  const guardadas = JSON.parse(await readFile(RUTA, 'utf8').catch(() => '{}'));
  for (const [clave, palabras] of Object.entries(guardadas)) {
    const hoy = actuales[clave];
    if (!hoy) continue; // si desaparece el ítem ya avisa la comprobación de ids
    const faltan = palabras.filter((w) => !hoy.includes(w));
    if (faltan.length) error(`Imágenes de la familia en peligro: en "${clave}" ya no están las palabras ${faltan.map((w) => `"${w}"`).join(', ')} (cambiarlas hace que sus dibujos propios dejen de usarse; añade la nueva palabra en vez de sustituir la antigua).`);
  }
  if (process.argv.includes('--fijar-ids')) {
    const unidas = { ...guardadas };
    for (const [clave, palabras] of Object.entries(actuales)) unidas[clave] = [...new Set([...(guardadas[clave] || []), ...palabras])];
    await writeFile(RUTA, JSON.stringify(unidas, null, 1) + '\n');
    console.log(`✔ tools/palabras-protegidas.json actualizado (${Object.keys(unidas).length} ítems con ejemplos).`);
  } else if (Object.entries(actuales).some(([c, ws]) => ws.some((w) => !(guardadas[c] || []).includes(w)))) {
    aviso('Hay palabras de ejemplo nuevas sin proteger: ejecuta «node tools/comprobar.mjs --fijar-ids» y sube tools/palabras-protegidas.json.');
  }
}

for (const k of ['acierto', 'aciertoTarde', 'casi', 'pista', 'fin', 'bienvenida', 'repaso', 'dormir']) {
  if (!comun[k]) error(`content/comun.json: falta "${k}".`);
}

const idsJuegos = new Set(JUEGOS.map((j) => j.id));
for (const id of IDS_JUEGOS) if (!JUEGOS.some((j) => j.id === id)) error(`games/indice.js: el cargador «${id}» no lleva al juego con ese id.`);
for (const a of asignaturas) {
  const donde = `content/${a.curso}/${a.id}.json`;
  if (!cursos.find((c) => c.id === a.curso).asignaturas.includes(a.id)) error(`${donde}: el "id" no coincide con el nombre del archivo.`);
  if (!/^[a-z0-9-]+$/.test(a.id || '')) error(`${donde}: el "id" solo puede tener minúsculas, números y guiones.`);
  if (!a.titulo) error(`${donde}: falta "titulo".`);
  if (!['activa', 'preparada'].includes(a.estado)) error(`${donde}: "estado" debe ser "activa" o "preparada".`);
  // «requiere»: asignaturas del mismo curso que hay que completar antes (se cierra el lugar en el mapa hasta entonces).
  for (const r of a.requiere || []) {
    if (r === a.id || !asignaturas.some((x) => x.id === r && x.curso === a.curso)) error(`${donde}: "requiere" menciona "${r}", que no es otra asignatura de este curso.`);
  }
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
  // Parejas de personaje y meta (trazar y laberinto), modos de globos y configuración de clasificar.
  for (const juego of ['trazar', 'laberinto']) {
    for (const par of a[juego]?.parejas || []) {
      if (!par.personaje || !par.meta || !par.frase) error(`${donde}: cada pareja de «${juego}» necesita «personaje», «meta» y «frase».`);
    }
  }
  for (const m of a.globos?.modos || []) {
    if (!m.id || !m.decir || !m.globo) error(`${donde}: cada modo de «globos» necesita «id», «decir» y «globo».`);
  }
  if (a.clasificar && (!a.clasificar.caja || !a.clasificar.objeto || !a.clasificar.decir)) {
    error(`${donde}: «clasificar» necesita «caja», «objeto» y «decir».`);
  }
  // Ítems con dibujos para trazar, laberintos, puntos o palabras: que estén bien formados.
  const letrasValidas = new Set(ABECEDARIO.map((l) => l.letra));
  for (const it of a.items) {
    for (const tr of it.trazos || []) {
      if (!Array.isArray(tr) || tr.length < 2 || tr.some((p) => !(p[0] >= 0 && p[0] <= 100 && p[1] >= 0 && p[1] <= 100))) {
        error(`${donde}: el ítem «${it.id}» tiene un trazo con menos de 2 puntos o fuera de la caja de 0 a 100.`);
      }
    }
    if (it.laberinto && !(Number.isInteger(it.laberinto.cols) && Number.isInteger(it.laberinto.filas)
        && it.laberinto.cols >= 3 && it.laberinto.filas >= 3 && it.laberinto.cols <= 16 && it.laberinto.filas <= 12)) {
      error(`${donde}: el laberinto «${it.id}» necesita «cols» y «filas» enteros entre 3 y 16 (columnas) y 12 (filas).`);
    }
    if (it.puntos) {
      const p = it.puntos;
      const max = it.etiquetas === 'letras' ? ABECEDARIO.length : 20;
      if (p.length < 4 || p.length > max) error(`${donde}: «${it.id}» tiene ${p.length} puntos (entre 4 y ${max}).`);
      const juntos = p.some((x, i) => p.slice(i + 1).some((y) => Math.hypot(x[0] - y[0], x[1] - y[1]) < 9));
      if (juntos) error(`${donde}: en «${it.id}» hay dos puntos a menos de 9 de distancia (se taparían entre sí).`);
      if (p.some((x) => x[0] < 3 || x[0] > 97 || x[1] < 3 || x[1] > 97)) error(`${donde}: «${it.id}» tiene puntos pegados al borde (entre 3 y 97).`);
    }
    if (it.texto && (a.juegos || []).includes('palabras')) {
      if (![...it.texto].every((c) => letrasValidas.has(c))) error(`${donde}: la palabra «${it.id}» solo puede tener letras mayúsculas del abecedario (sin tildes).`);
      if (!it.emoji) error(`${donde}: la palabra «${it.id}» necesita un «emoji» (su dibujo).`);
      if (it.texto.toLowerCase() !== it.id) aviso(`${donde}: el id «${it.id}» debería ser el texto en minúsculas.`);
    }
  }
  if (a.estado === 'activa' && !juegosDe(a).length) error(`${donde}: está activa pero ningún juego disponible la admite.`);
  for (const e of erroresLecciones(a)) error(`${donde} («aprende»): ${e}`);
}

// 2. Frases: dos textos distintos no deben dar el mismo nombre de archivo.
const porId = new Map();
for (const a of asignaturas) {
  for (const j of JUEGOS) {
    if (!j.frases || !(a.juegos || []).includes(j.id) || !j.admite(a)) continue;
    for (const t of j.frases(a)) {
      const id = idAudio(t);
      if (porId.has(id) && porId.get(id) !== t) aviso(`Las frases "${porId.get(id)}" y "${t}" comparten archivo ${id}.mp3.`);
      porId.set(id, t);
    }
  }
}
const frases = todasLasFrases(asignaturas, comun, JUEGOS, [frasesAprende], await frasesSueltas(asignaturas, comun));

{
  const dichas = new Set(frases.map((f) => f.id));
  const hay = new Set(await grabaciones());
  const sobran = [...hay].filter((id) => !dichas.has(id));
  if (sobran.length) aviso(`Grabaciones que ya no dice nadie (${sobran.length}): audio/${sobran.slice(0, 5).join('.mp3, audio/')}.mp3`);
  const faltan = frases.filter((f) => (!f.idioma || f.idioma.startsWith('es')) && !hay.has(f.id));
  if (faltan.length) aviso(`${faltan.length} frases sin grabar (sonarían con la voz del navegador): «${faltan.slice(0, 4).map((f) => f.texto).join('», «')}»… Ver docs/VOCES-PIPER.md.`);
}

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
// 3b. Ilustraciones: cada emoji usado debe tener su dibujo en imagenes/emoji/.
{
  const usados = new Set();
  for (const f of archivos.filter((f) => /\.(json|js|css|html)$/.test(f) && !f.startsWith('imagenes/'))) {
    for (const m of (await readFile(path.join(RAIZ, f), 'utf8')).matchAll(EMOJI)) usados.add(m[0]);
  }
  const sin = [];
  for (const e of usados) if (!(await existe(`imagenes/emoji/${claveEmoji(e)}.svg`))) sin.push(e);
  const fotos = JSON.parse(await readFile(path.join(RAIZ, 'imagenes/fotos/indice.json'), 'utf8').catch(() => '{}')).fotos || {};
  for (const [k, f] of Object.entries(fotos)) {
    if (!(await existe(`imagenes/fotos/${f}`))) error(`imagenes/fotos/indice.json: falta el archivo ${f} (de ${k}).`);
  }
  if (sin.length) aviso(`Emojis sin ilustración (${sin.join(' ')}): se verán con la fuente del sistema. Ejecuta tools/generar-ilustraciones.mjs.`);
}
for (const f of ['icons/icono-192.png', 'icons/icono-512.png', 'icons/icono-maskable-512.png']) {
  if (!(await existe(f))) error(`Falta ${f} (node tools/generar-iconos.mjs).`);
}

// Los créditos que obligan las licencias (generar-ilustraciones.mjs rehace el archivo: ya se perdieron una vez).
const licencias = await readFile(path.join(RAIZ, 'LICENCIAS.md'), 'utf8');
for (const x of ['Fluent Emoji', 'Twemoji', 'Nunito', 'Sharvard Corpus']) if (!licencias.includes(x)) error(`LICENCIAS.md: falta el crédito de «${x}».`);

// Resultado
for (const a of avisos) console.log('⚠', a);
for (const e of errores) console.log('✖', e);
console.log(`\n${cursos.length} cursos, ${asignaturas.length} asignaturas (${asignaturas.filter((a) => a.estado === 'activa').length} activas), ${frases.length} frases, ${archivos.length} archivos.`);
if (errores.length) {
  console.log(`✖ ${errores.length} error(es).`);
  process.exit(1);
}
console.log('✔ Todo correcto.');
