// Dificultad adaptativa: cuántas opciones se ven en cada asignatura.
//
// Si en una sesión acierta casi todo a la primera, la próxima vez habrá una opción más;
// si le cuesta, una menos. Solo cambia el número de opciones: nunca se adelantan
// contenidos de cursos posteriores (decisión de la familia).
import * as bd from './db.js';

export const MIN_OPCIONES = 2;
export const MAX_OPCIONES = 4;
export const OPCIONES_INICIALES = 3;
const MIN_RESULTADOS = 3; // con menos preguntas no se cambia nada (p. ej. un repaso mezclado)

/** Función pura: siguiente número de opciones según los resultados de una sesión. */
export function siguienteNivel(actual, resultados) {
  const validos = resultados.filter((r) => !r.omitido);
  if (validos.length < MIN_RESULTADOS) return actual;
  const tasa = validos.filter((r) => r.acierto).length / validos.length;
  if (tasa >= 0.8) return Math.min(actual + 1, MAX_OPCIONES);
  if (tasa <= 0.4) return Math.max(actual - 1, MIN_OPCIONES);
  return actual;
}

export async function niveles() {
  return (await bd.leer('estado', 'niveles')) || {};
}

export async function nivelDe(asignatura) {
  return (await niveles())[asignatura] ?? OPCIONES_INICIALES;
}

export async function actualizarNivel(asignatura, resultados) {
  const todos = await niveles();
  const actual = todos[asignatura] ?? OPCIONES_INICIALES;
  const nuevo = siguienteNivel(actual, resultados);
  if (nuevo !== actual) {
    todos[asignatura] = nuevo;
    await bd.escribir('estado', todos, 'niveles');
  }
  return nuevo;
}
