// Límite de tiempo diario.
//
// Cuenta el tiempo de juego (con la app visible y fuera de la pantalla Familia).
// Al llegar al límite, la sesión en curso termina con normalidad y después las
// estrellitas «se van a dormir» hasta el día siguiente. Un adulto puede dar más
// tiempo desde Familia. El límite se elige en Familia (0 = sin límite).
import * as bd from './db.js';
import { ajustes } from './ajustes.js';

const PASO = 5; // segundos entre cuentas

/** Fecha local AAAA-MM-DD (el día cambia a medianoche de la tablet). */
export const hoy = (fecha = new Date()) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

let registro = { fecha: hoy(), segundos: 0, extraMinutos: 0 };
let temporizador = null;

function alDia() {
  if (registro.fecha !== hoy()) registro = { fecha: hoy(), segundos: 0, extraMinutos: 0 };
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

export function minutosHoy() {
  alDia();
  return Math.round(registro.segundos / 60);
}

export async function darMasTiempo(minutos) {
  alDia();
  registro.extraMinutos = (registro.extraMinutos || 0) + minutos;
  await guardar();
}
