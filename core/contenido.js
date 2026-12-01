// Carga del contenido de las asignaturas (/content/*.json).
// El contenido está separado del código: para añadir o cambiar preguntas
// solo hay que tocar los JSON (ver README).

const cache = new Map();

async function cargarJSON(ruta) {
  if (cache.has(ruta)) return cache.get(ruta);
  const promesa = fetch(ruta).then((r) => {
    if (!r.ok) throw new Error(`No se pudo cargar ${ruta} (${r.status})`);
    return r.json();
  });
  cache.set(ruta, promesa);
  promesa.catch(() => cache.delete(ruta));
  return promesa;
}

/** Frases comunes (felicitaciones, ánimos…). */
export function cargarComun() {
  return cargarJSON('content/comun.json');
}

/** Lista de ids de asignaturas en el orden en que se muestran. */
export async function cargarIndice() {
  const indice = await cargarJSON('content/indice.json');
  return indice.asignaturas;
}

export async function cargarAsignatura(id) {
  const a = await cargarJSON(`content/${id}.json`);
  a.idioma ??= 'es-ES';
  a.items ??= [];
  return a;
}

/** Carga todas las asignaturas del índice (activas y preparadas). */
export async function cargarTodas() {
  const ids = await cargarIndice();
  const res = await Promise.allSettled(ids.map(cargarAsignatura));
  return res
    .filter((r) => {
      if (r.status === 'rejected') console.error(r.reason);
      return r.status === 'fulfilled';
    })
    .map((r) => r.value);
}

export const esActiva = (a) => a.estado === 'activa' && a.items.length > 0;
