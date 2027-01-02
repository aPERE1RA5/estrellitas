// Estrellas y tienda de desbloqueo.
// Se gana 1 estrella por cada ítem acertado a la primera y se gastan en el avatar.
import * as bd from './db.js';
import { CATALOGO, avatarValido } from './avatar.js';

const oyentes = new Set();

/** Avisar cuando cambian las estrellas (para actualizar contadores en pantalla). */
export function alCambiarEstrellas(fn) {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

export async function estrellas() {
  return (await bd.leer('estado', 'estrellas')) || 0;
}

/** Lo que valen las cosas que ya ha conseguido: esas estrellas no se han ido, brillan en ellas. Función pura. */
export const valorDe = (ids) => Object.values(CATALOGO).flatMap((c) => c.opciones).reduce((n, o) => n + (ids.includes(o.id) ? o.precio || 0 : 0), 0);

/**
 * Todas las estrellas que ha ganado desde el principio: no baja nunca (comprar no las quita). Lo ganado antes de que existiera esta
 * cuenta sale de lo que tiene más lo que valen sus cosas.
 */
export async function estrellasGanadas() {
  const [saldo, guardadas, mias] = await Promise.all([estrellas(), bd.leer('estado', 'estrellasGanadas'), bd.leer('estado', 'desbloqueados')]);
  return Math.max(guardadas || 0, saldo + valorDe(mias || []));
}

export const sumarEstrellas = (n = 1) => bd.enSerie('estrellas', async () => {
  const [total, ganadas] = [(await estrellas()) + n, (await estrellasGanadas()) + Math.max(0, n)];
  await bd.escribirVarios([['estrellas', total], ['estrellasGanadas', ganadas]]);
  oyentes.forEach((fn) => fn(total));
  return total;
});

/** Ids de elementos desbloqueados (los gratuitos siempre lo están). */
export async function desbloqueados() {
  const guardados = (await bd.leer('estado', 'desbloqueados')) || [];
  const gratis = Object.values(CATALOGO).flatMap((c) => c.opciones.filter((o) => !o.precio).map((o) => o.id));
  return new Set([...gratis, ...guardados]);
}

/** Intenta comprar. Devuelve true si se ha desbloqueado. */
export const comprar = (idElemento) => bd.enSerie('estrellas', async () => {
  const elemento = Object.values(CATALOGO).flatMap((c) => c.opciones).find((o) => o.id === idElemento);
  if (!elemento) return false;
  const tengo = await desbloqueados();
  if (tengo.has(idElemento)) return true;
  const saldo = (await estrellas()) - elemento.precio;
  if (saldo < 0) return false;
  const guardados = (await bd.leer('estado', 'desbloqueados')) || [];
  // Las estrellas y lo comprado se guardan a la vez: nunca se gastan sin recibirlo.
  await bd.escribirVarios([['estrellas', saldo], ['desbloqueados', [...guardados, idElemento]]]);
  oyentes.forEach((fn) => fn(saldo));
  return true;
});

export async function avatarGuardado() {
  return avatarValido(await bd.leer('estado', 'avatar'));
}

export async function guardarAvatar(config) {
  await bd.escribir('estado', config, 'avatar');
}

/** ¿Ya ha tenido su primer saludo (y la explicación de la tienda)? Solo se hace una vez. */
export async function saludoHecho() {
  return !!(await bd.leer('estado', 'saludoHecho'));
}

/** Cómo está la partida REAL de ella (también desde el modo prueba): ¿vio ya la introducción? ¿cuántos ejercicios lleva? */
export async function estadoPartidaReal() {
  const [hecho, ejercicios] = await Promise.all([bd.leerReal('estado', 'saludoHecho'), bd.contarReal('progreso')]);
  return { saludoHecho: !!hecho, ejercicios };
}

/** Vuelve a activar la introducción en la partida real (si se vio por error): la verá al pulsar Empezar. */
export async function reactivarSaludoReal() {
  await bd.escribirEstadoReal(false, 'saludoHecho');
}

export async function marcarSaludoHecho() {
  await bd.escribir('estado', true, 'saludoHecho');
}

/**
 * El premio al que se acerca: el elemento más barato que aún no tiene.
 * Devuelve { id, capa, precio, saldo, puedeCanjear } o null si ya lo tiene todo.
 */
export async function proximoPremio() {
  const [tengo, saldo] = await Promise.all([desbloqueados(), estrellas()]);
  const pendientes = Object.entries(CATALOGO)
    .flatMap(([capa, c]) => c.opciones.map((o) => ({ id: o.id, capa, precio: o.precio })))
    .filter((o) => !tengo.has(o.id))
    .sort((a, b) => a.precio - b.precio);
  if (!pendientes.length) return null;
  return { ...pendientes[0], saldo, puedeCanjear: saldo >= pendientes[0].precio };
}
