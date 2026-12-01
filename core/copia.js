// Copia de seguridad: exportar e importar todo lo guardado en un archivo JSON.
import * as bd from './db.js';
import { exportarImagenes, importarImagenes } from './imagenes.js';

const FORMATO = 'estrellitas-copia';
const VERSION = 2; // 2: incluye las imágenes propias

export async function exportar() {
  return {
    formato: FORMATO,
    version: VERSION,
    fecha: new Date().toISOString(),
    progreso: await bd.todos('progreso'),
    estado: Object.fromEntries(await bd.entradas('estado')),
    imagenes: await exportarImagenes(),
  };
}

/** Descarga la copia como archivo en la tablet. */
export async function descargarCopia() {
  const datos = await exportar();
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `estrellitas-copia-${datos.fecha.slice(0, 10)}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  await bd.escribir('estado', datos.fecha, 'ultimaCopia');
}

export const DIAS_AVISO_COPIA = 30;

/** Días desde la última copia exportada (null si nunca se ha hecho). */
export async function diasDesdeUltimaCopia(ahora = Date.now()) {
  const fecha = await bd.leer('estado', 'ultimaCopia');
  return fecha ? Math.floor((ahora - Date.parse(fecha)) / 864e5) : null;
}

/** Sustituye todos los datos por los de la copia. Lanza un error si el archivo no es válido. */
export async function importar(datos) {
  if (!datos || datos.formato !== FORMATO || !Array.isArray(datos.progreso) || typeof datos.estado !== 'object') {
    throw new Error('El archivo no es una copia de Estrellitas.');
  }
  if (datos.version > VERSION) throw new Error('La copia es de una versión más nueva de la app.');
  const validos = datos.progreso.filter((r) => r && typeof r.id === 'string' && r.asignatura && r.item);
  await bd.vaciar('progreso');
  await bd.vaciar('estado');
  for (const r of validos) await bd.escribir('progreso', r);
  for (const [k, v] of Object.entries(datos.estado)) await bd.escribir('estado', v, k);
  // Las copias antiguas (versión 1) no traen imágenes: se conservan las que haya.
  const imagenes = Array.isArray(datos.imagenes) ? await importarImagenes(datos.imagenes) : null;
  return { progreso: validos.length, imagenes };
}

/** Borra progreso, estrellas, avatar y desbloqueos (los ajustes y las imágenes se conservan). */
export async function borrarTodo() {
  const ajustes = await bd.leer('estado', 'ajustes');
  await bd.vaciar('progreso');
  await bd.vaciar('estado');
  if (ajustes) await bd.escribir('estado', ajustes, 'ajustes');
}
