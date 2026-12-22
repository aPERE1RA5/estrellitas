// Copia de seguridad: exportar e importar todo lo guardado en un archivo JSON.
import * as bd from './db.js';
import { exportarImagenes, imagenesDeCopia, olvidarImagenes } from './imagenes.js';

const FORMATO = 'estrellitas-copia';
const VERSION = 2; // 2: incluye las imágenes propias

/** Las copias son siempre de la partida de verdad: en modo prueba guardarían la de prueba (y al importar se perderían las fotos). */
export const copiasDisponibles = () => !bd.MODO_PRUEBA;
const exigirPartidaReal = () => {
  if (!copiasDisponibles()) throw new Error('En modo prueba no se pueden hacer ni importar copias. Sal del modo prueba primero.');
};

export async function exportar() {
  exigirPartidaReal();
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

/** ¿Se puede enviar la copia con «Compartir» (correo, nube, otro móvil)? */
export const puedeCompartir = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof navigator.canShare === 'function';

/** Abre el menú Compartir de la tablet con la copia como archivo. Devuelve false si no se pudo (se cancela o no hay soporte). */
export async function compartirCopia() {
  const datos = await exportar();
  const archivo = new File([JSON.stringify(datos)], `estrellitas-copia-${datos.fecha.slice(0, 10)}.json`, { type: 'application/json' });
  if (!puedeCompartir() || !navigator.canShare({ files: [archivo] })) return false;
  try {
    await navigator.share({ files: [archivo], title: 'Copia de Estrellitas' });
  } catch {
    return false; // la persona cerró el menú
  }
  await bd.escribir('estado', datos.fecha, 'ultimaCopia');
  return true;
}

export const DIAS_AVISO_COPIA = 7;

/** Días desde la última copia exportada (null si nunca se ha hecho). */
export async function diasDesdeUltimaCopia(ahora = Date.now()) {
  const fecha = await bd.leer('estado', 'ultimaCopia');
  return fecha ? Math.floor((ahora - Date.parse(fecha)) / 864e5) : null;
}

const esObjeto = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const registroValido = (r) => esObjeto(r) && typeof r.asignatura === 'string' && typeof r.item === 'string' && r.id === `${r.asignatura}/${r.item}`;

/** Comprueba el archivo SIN tocar nada. Devuelve { fecha, progreso (registros válidos), estrellas, imagenes (cuántas o null) } o lanza un error. */
export function revisarCopia(datos) {
  if (!esObjeto(datos) || datos.formato !== FORMATO || !Array.isArray(datos.progreso) || !esObjeto(datos.estado)) {
    throw new Error('El archivo no es una copia de Estrellitas o está dañado.');
  }
  if (datos.version > VERSION) throw new Error('La copia es de una versión más nueva de la app.');
  const progreso = datos.progreso.filter(registroValido).map((r) => ({
    ...r, aciertos: Number(r.aciertos) || 0, fallos: Number(r.fallos) || 0, caja: Number(r.caja) || 0, confusiones: esObjeto(r.confusiones) ? r.confusiones : {},
  }));
  if (datos.progreso.length && !progreso.length) throw new Error('La copia está dañada: no se puede leer su progreso.');
  return { fecha: datos.fecha || null, progreso, estrellas: Number(datos.estado.estrellas) || 0, imagenes: Array.isArray(datos.imagenes) ? datos.imagenes.length : null };
}

/** Sustituye todos los datos por los de la copia, de una sola vez (o todo o nada). Lanza un error, sin cambiar nada, si el archivo no es válido. */
export async function importar(datos) {
  exigirPartidaReal();
  const { progreso } = revisarCopia(datos);
  // Las copias antiguas (versión 1) no traen imágenes: se conservan las que haya. Se preparan antes de tocar nada.
  const imagenes = Array.isArray(datos.imagenes) ? imagenesDeCopia(datos.imagenes) : null;
  const propios = await guardarDeFamilia(); // si la copia no los trae, se conservan
  await bd.reemplazar({ progreso, estado: { ...propios, ...datos.estado }, imagenes });
  if (imagenes) olvidarImagenes();
  return { progreso: progreso.length, imagenes: imagenes ? imagenes.length : null };
}

/** Lo que la familia ha configurado (ajustes y nombres de imágenes): nunca se borra al reiniciar el progreso. */
async function guardarDeFamilia() {
  const propios = {};
  for (const k of bd.CLAVES_DE_FAMILIA) {
    const v = await bd.leer('estado', k);
    if (v !== undefined && v !== null) propios[k] = v;
  }
  return propios;
}

/** Borra progreso, estrellas, avatar y desbloqueos (los ajustes, los nombres y las imágenes se conservan). */
export async function borrarTodo() {
  const propios = await guardarDeFamilia();
  await bd.reemplazar({ estado: bd.MODO_PRUEBA ? {} : propios });
}
