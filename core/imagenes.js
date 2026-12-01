// Imágenes propias: dibujos que la familia sube desde la tablet.
//
// Se guardan SOLO en la tablet (IndexedDB), ya recortadas y optimizadas, y nunca
// se suben a GitHub ni a ningún servidor. Si un hueco no tiene imagen propia,
// los juegos usan el dibujo que trae la app (el emoji del JSON).
//
// Cada imagen tiene una clave que dice dónde se usa:
//   vocales/a/abeja   -> el ejemplo "abeja" del ítem "a" de vocales
//   animales/vaca     -> el propio ítem (su campo "emoji")
//   favoritos/xxxx    -> favoritos: se usan para contar y como premio al terminar
import * as bd from './db.js';
import { idAudio } from './frases.js';

export const PREFIJO_FAVORITOS = 'favoritos/';

const urls = new Map(); // clave -> objectURL (en memoria, para dibujar sin esperas)

export const claveItem = (asignatura, item) => `${asignatura}/${item}`;
// Si el ejemplo no tiene palabra, se usa el código del emoji (p. ej. "1f337").
const codigoEmoji = (e = '') => [...e].map((c) => c.codePointAt(0).toString(16)).filter((h) => h !== 'fe0f').join('-');
export const claveEjemplo = (asignatura, item, ejemplo) =>
  `${asignatura}/${item}/${(ejemplo.palabra && idAudio(ejemplo.palabra)) || codigoEmoji(ejemplo.emoji)}`;

function ponerUrl(clave, blob) {
  if (urls.has(clave)) URL.revokeObjectURL(urls.get(clave));
  urls.set(clave, URL.createObjectURL(blob));
}

/** Cargar al arrancar la app. */
export async function cargarImagenes() {
  for (const r of await bd.todos('imagenes')) if (r.blob) ponerUrl(r.clave, r.blob);
}

/** URL de la imagen propia para esa clave, o null si no hay (se usará la de la app). */
export function urlImagen(clave) {
  return urls.get(clave) || null;
}

/** URLs de los favoritos. */
export function favoritos() {
  return [...urls].filter(([k]) => k.startsWith(PREFIJO_FAVORITOS)).map(([, u]) => u);
}

export function clavesFavoritos() {
  return [...urls.keys()].filter((k) => k.startsWith(PREFIJO_FAVORITOS));
}

export async function guardarImagen(clave, blob) {
  await bd.escribir('imagenes', { clave, blob, fecha: new Date().toISOString() });
  ponerUrl(clave, blob);
}

export async function nuevoFavorito(blob) {
  const clave = PREFIJO_FAVORITOS + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await guardarImagen(clave, blob);
  return clave;
}

export async function borrarImagen(clave) {
  await bd.borrar('imagenes', clave);
  if (urls.has(clave)) URL.revokeObjectURL(urls.get(clave));
  urls.delete(clave);
}

/**
 * Sitios de una asignatura donde se puede poner un dibujo propio:
 * todo lo que en el JSON es un emoji (ítems y ejemplos).
 * Devuelve [{ clave, emoji, etiqueta }]
 */
export function huecos(asignatura) {
  const res = [];
  for (const it of asignatura.items || []) {
    if (it.emoji) res.push({ clave: claveItem(asignatura.id, it.id), emoji: it.emoji, etiqueta: it.decir || it.id });
    for (const ej of it.ejemplos || []) {
      if (ej.emoji) res.push({ clave: claveEjemplo(asignatura.id, it.id, ej), emoji: ej.emoji, etiqueta: ej.palabra || it.decir || it.id });
    }
  }
  return res;
}

// --- Copia de seguridad (las imágenes viajan dentro del .json, en base64) ---

function blobABase64(blob) {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onload = () => resolver(String(lector.result).split(',')[1]);
    lector.onerror = () => rechazar(lector.error);
    lector.readAsDataURL(blob);
  });
}

function base64ABlob(datos, tipo) {
  const binario = atob(datos);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return new Blob([bytes], { type: tipo });
}

export async function exportarImagenes() {
  const lista = [];
  for (const r of await bd.todos('imagenes')) {
    if (r.blob) lista.push({ clave: r.clave, tipo: r.blob.type, fecha: r.fecha, datos: await blobABase64(r.blob) });
  }
  return lista;
}

/** Sustituye todas las imágenes por las de la copia. */
export async function importarImagenes(lista) {
  await bd.vaciar('imagenes');
  for (const u of urls.values()) URL.revokeObjectURL(u);
  urls.clear();
  let n = 0;
  for (const im of lista || []) {
    if (!im?.clave || !im.datos) continue;
    await guardarImagen(im.clave, base64ABlob(im.datos, im.tipo || 'image/jpeg'));
    n++;
  }
  return n;
}
