// Trofeos por asignatura: la celebración especial al dominar una asignatura entera (Fase 2 del plan).
//   🏅 medalla: ha ganado todos los niveles previstos para su edad (`completada` en core/dificultad.js).
//   🏆 copa: tiene dominados todos los temas (100 %: acertados a la primera en repasos de 3 días distintos).
// Se guardan en `estado/trofeos` ({ 'letras/medalla': '2026-12-08', … }) para celebrarlos una sola vez. Nunca se quitan.
import * as bd from './db.js';

export const TROFEOS = {
  medalla: { icono: '🏅', nombre: 'Medalla', frase: 'trofeoMedalla' },
  copa: { icono: '🏆', nombre: 'Copa', frase: 'trofeoCopa' },
};

const clave = (asignatura, tipo) => `${asignatura}/${tipo}`;

/** Trofeos que se acaban de ganar en una asignatura (los que ya tenía no cuentan). Función pura. */
export function trofeosNuevos(tengo, { asignatura, completada, porcentaje }) {
  const nuevos = [];
  if (completada && !tengo[clave(asignatura, 'medalla')]) nuevos.push('medalla');
  if (porcentaje >= 100 && !tengo[clave(asignatura, 'copa')]) nuevos.push('copa');
  return nuevos;
}

/** Trofeos de una asignatura, en orden: [{ tipo, ganado }]. Función pura. */
export const trofeosDe = (tengo, asignatura) => Object.keys(TROFEOS).map((tipo) => ({ tipo, ganado: !!tengo[clave(asignatura, tipo)] }));

export async function trofeos() {
  return (await bd.leer('estado', 'trofeos')) || {};
}

/** Apunta los trofeos ganados (con la fecha) y devuelve los nuevos. */
export async function premiarTrofeos(datos, fecha = new Date()) {
  const tengo = await trofeos();
  const nuevos = trofeosNuevos(tengo, datos);
  if (nuevos.length) {
    const dia = fecha.toISOString().slice(0, 10);
    await bd.escribir('estado', { ...tengo, ...Object.fromEntries(nuevos.map((t) => [clave(datos.asignatura, t), dia])) }, 'trofeos');
  }
  return nuevos;
}
