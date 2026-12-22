// Misiones en casa: las ideas para practicar sin pantalla que ya han hecho, con su foto si la hay. Solo en la tablet.
// estado/misiones = [{ id, fecha: 'AAAA-MM-DD', asignatura (o null), icono, texto }], de la más antigua a la más nueva.
// La foto va aparte, con las demás imágenes (`mision/<id>`): si falta (copia antigua, borrada), se ve el icono.
// Como todo lo que sube la familia, vive en la base real también en modo prueba y no se borra al empezar de cero (CLAVES_DE_FAMILIA).
import * as bd from './db.js';
import { hoy, diasHasta } from './diario.js';
import { PREFIJO_MISION, guardarImagen, borrarImagen, urlImagen, asegurarImagenes } from './imagenes.js';

const CLAVE = 'misiones';
const claveFoto = (id) => PREFIJO_MISION + id;

export const leerMisiones = async () => (await bd.leer('estado', CLAVE)) || [];
const cambiar = (f) => bd.enSerie(`estado/${CLAVE}`, async () => { const l = f(await leerMisiones()); await bd.escribir('estado', l, CLAVE); return l; });

/** Dirección de su foto, o null. Antes: `asegurarFotos`. */
export const fotoMision = (id) => urlImagen(claveFoto(id));
export const asegurarFotos = (misiones) => asegurarImagenes(misiones.map((m) => claveFoto(m.id)));

/** Guarda una misión hecha (con foto o sin ella). Primero la foto: si no cabe, no queda nada a medias. */
export async function nuevaMision({ asignatura = null, icono, texto, foto = null }) {
  const m = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), fecha: hoy(), asignatura, icono, texto };
  if (foto) await guardarImagen(claveFoto(m.id), foto);
  try {
    await cambiar((l) => [...l, m]);
  } catch (e) {
    if (foto) await borrarImagen(claveFoto(m.id)).catch(() => {});
    throw e;
  }
  return m;
}

export const ponerFoto = (id, foto) => guardarImagen(claveFoto(id), foto);

export async function borrarMision(id) {
  await cambiar((l) => l.filter((m) => m.id !== id));
  await borrarImagen(claveFoto(id));
}

/** Las hechas en los últimos `dias` días. Función pura. */
export function hechasEn(misiones, fecha, dias) {
  const [desde] = diasHasta(fecha, dias);
  return misiones.filter((m) => m.fecha >= desde && m.fecha <= fecha);
}
