// Estrellas y tienda de desbloqueo.
// Se gana 1 estrella por cada ítem acertado a la primera y se gastan en el avatar.
import * as bd from './db.js';
import { CATALOGO, AVATAR_INICIAL } from './avatar.js';

const oyentes = new Set();

/** Avisar cuando cambian las estrellas (para actualizar contadores en pantalla). */
export function alCambiarEstrellas(fn) {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

export async function estrellas() {
  return (await bd.leer('estado', 'estrellas')) || 0;
}

export async function sumarEstrellas(n = 1) {
  const total = (await estrellas()) + n;
  await bd.escribir('estado', total, 'estrellas');
  oyentes.forEach((fn) => fn(total));
  return total;
}

async function gastarEstrellas(n) {
  const actual = await estrellas();
  if (actual < n) return false;
  await bd.escribir('estado', actual - n, 'estrellas');
  oyentes.forEach((fn) => fn(actual - n));
  return true;
}

/** Ids de elementos desbloqueados (los gratuitos siempre lo están). */
export async function desbloqueados() {
  const guardados = (await bd.leer('estado', 'desbloqueados')) || [];
  const gratis = Object.values(CATALOGO).flatMap((c) => c.opciones.filter((o) => !o.precio).map((o) => o.id));
  return new Set([...gratis, ...guardados]);
}

/** Intenta comprar. Devuelve true si se ha desbloqueado. */
export async function comprar(idElemento) {
  const elemento = Object.values(CATALOGO).flatMap((c) => c.opciones).find((o) => o.id === idElemento);
  if (!elemento) return false;
  const tengo = await desbloqueados();
  if (tengo.has(idElemento)) return true;
  if (!(await gastarEstrellas(elemento.precio))) return false;
  const guardados = (await bd.leer('estado', 'desbloqueados')) || [];
  await bd.escribir('estado', [...guardados, idElemento], 'desbloqueados');
  return true;
}

export async function avatarGuardado() {
  return { ...AVATAR_INICIAL, ...((await bd.leer('estado', 'avatar')) || {}) };
}

export async function guardarAvatar(config) {
  await bd.escribir('estado', config, 'avatar');
}
