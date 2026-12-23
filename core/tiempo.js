// Límite de tiempo diario.
//
// Cuenta el tiempo de juego (con la app visible y fuera de la pantalla Familia).
// Al llegar al límite, la sesión en curso termina con normalidad y después las
// estrellitas «se van a dormir» hasta el día siguiente. Un adulto puede dar más
// tiempo desde Familia. El límite se elige en Familia (0 = sin límite).
import * as bd from './db.js';
import { ajustes } from './ajustes.js';
import { hoy, apuntar } from './diario.js';

const PASO = 5; // segundos entre cuentas

export { hoy };

let registro = { fecha: hoy(), segundos: 0, extraMinutos: 0 };
let temporizador = null;

function alDia() {
  if (registro.fecha === hoy()) return;
  if (registro.segundos) apuntar(registro.fecha, { segundos: registro.segundos }); // el día que acaba pasa al resumen semanal
  registro = { fecha: hoy(), segundos: 0, extraMinutos: 0 };
}

export async function cargarTiempo() {
  const guardado = await bd.leer('estado', 'tiempo');
  if (guardado) registro = guardado;
  alDia();
}

const guardar = () => bd.escribir('estado', registro, 'tiempo').catch(() => {});

/** Empieza a contar. `contando()` dice si ahora cuenta (p. ej., no en Familia). */
export function iniciarContador(contando) {
  clearInterval(temporizador);
  temporizador = setInterval(() => {
    alDia();
    if (document.visibilityState !== 'visible' || !contando()) return;
    registro.segundos += PASO;
    guardar();
  }, PASO * 1000);
}

/** Función pura para probarla: segundos que quedan (Infinity si no hay límite). */
export function segundosRestantes({ segundos, extraMinutos }, minutosDiarios) {
  if (!minutosDiarios) return Infinity;
  return Math.max(0, (minutosDiarios + (extraMinutos || 0)) * 60 - segundos);
}

export function restante() {
  alDia();
  return segundosRestantes(registro, ajustes().minutosDiarios);
}

export const agotado = () => restante() <= 0;

/**
 * Zonas que la familia puede dejar sin límite (Familia → Tiempo): con el ajuste en false no gastan el tiempo del día y se puede
 * entrar aunque se haya acabado. `clases` = las de sus pantallas.
 */
export const ZONAS_TIEMPO = {
  familia: { ajuste: 'limiteFamilia', clases: ['en-familia', 'reino', 'cuento', 'cuento-inicio', 'cuento-juego', 'cuentos-libreria'] },
  taller: { ajuste: 'limiteTaller', clases: ['taller', 'pintar', 'colorear-libre', 'construir-libre', 'colorear-personaje'] },
};

export const limitada = (zona, aj = ajustes()) => aj[ZONAS_TIEMPO[zona].ajuste] !== false;

/** ¿Está en una pantalla que no gasta tiempo? `clases` = classList de la pantalla; `adulto` = la zona familia la abrió un adulto desde Familia. */
export function pantallaLibre(clases, { adulto = false } = {}, aj = ajustes()) {
  const zona = Object.keys(ZONAS_TIEMPO).find((z) => ZONAS_TIEMPO[z].clases.some((c) => clases.contains(c)));
  return !!zona && (!limitada(zona, aj) || (zona === 'familia' && adulto));
}

export function segundosHoy() {
  alDia();
  return registro.segundos;
}

export function minutosHoy() {
  alDia();
  return Math.round(registro.segundos / 60);
}

export async function darMasTiempo(minutos) {
  alDia();
  registro.extraMinutos = (registro.extraMinutos || 0) + minutos;
  await guardar();
}
