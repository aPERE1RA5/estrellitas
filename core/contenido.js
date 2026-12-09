// Carga del contenido (/content). El contenido está separado del código:
// para añadir o cambiar preguntas solo hay que tocar los JSON (ver README y CLAUDE.md).
//
// content/indice.json        cursos y, en cada uno, sus asignaturas en orden
// content/<curso>/<id>.json  una asignatura
// content/comun.json         frases comunes (felicitaciones, ánimos…)
//
// El id de cada asignatura es único en TODOS los cursos: el progreso se guarda
// como "<asignatura>/<item>", así que mover una asignatura de curso no lo pierde.

const cache = new Map();

// Al publicar, todo el contenido va junto en content/todo.json (una sola descarga, sin espacios). Sin publicar
// (el código tal cual) no existe: entonces se lee cada archivo.
let paquete = null;
function cargarPaquete() {
  paquete ||= fetch('content/todo.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return paquete;
}

async function cargarJSON(ruta) {
  if (cache.has(ruta)) return cache.get(ruta);
  const promesa = cargarPaquete().then((todo) => todo[ruta] || leerArchivo(ruta));
  cache.set(ruta, promesa);
  promesa.catch(() => cache.delete(ruta));
  return promesa;
}

function leerArchivo(ruta) {
  return fetch(ruta).then((r) => {
    if (!r.ok) throw new Error(`No se pudo cargar ${ruta} (${r.status})`);
    return r.json();
  });
}

/** Frases comunes (felicitaciones, ánimos…). */
export function cargarComun() {
  return cargarJSON('content/comun.json');
}

/** Cursos: [{ id, titulo, asignaturas: [ids] }] en orden. */
export async function cargarCursos() {
  const indice = await cargarJSON('content/indice.json');
  return indice.cursos;
}

export async function cargarAsignatura(curso, id) {
  const a = await cargarJSON(`content/${curso}/${id}.json`);
  a.curso = curso;
  a.idioma ??= 'es-ES';
  a.items ??= [];
  return a;
}

/** Carga todas las asignaturas de todos los cursos (activas y preparadas). */
export async function cargarTodas() {
  const cursos = await cargarCursos();
  const pares = cursos.flatMap((c) => c.asignaturas.map((id) => [c.id, id]));
  const res = await Promise.allSettled(pares.map(([c, id]) => cargarAsignatura(c, id)));
  return res
    .filter((r) => {
      if (r.status === 'rejected') console.error(r.reason);
      return r.status === 'fulfilled';
    })
    .map((r) => r.value);
}

export const esActiva = (a) => a.estado === 'activa' && a.items.length > 0;
