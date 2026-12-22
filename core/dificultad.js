// Dificultad adaptativa: cuántas opciones se ven en cada asignatura.
//
// Si en una sesión acierta casi todo a la primera, la próxima vez habrá una opción más;
// si le cuesta, una menos. Solo cambia el número de opciones: nunca se adelantan
// contenidos de cursos posteriores (decisión de la familia).
import * as bd from './db.js';
import { cargarJuegosDe, juegosDe } from '../games/indice.js';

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

/** Dificultad (2 a 5, ver MAX_DIFICULTAD) con las que se juega ahora esta asignatura (según el nivel elegido). */
export async function nivelDe(asignatura, juego = null, suave = false) {
  return opcionesActuales(asignatura, juego, suave);
}

export async function actualizarNivel(asignatura, resultados, opciones) {
  return registrarSesion(asignatura, resultados, opciones);
}

// ---------------------------------------------------------------------------------------------------------------------
// NIVELES VISIBLES (1 a 3) con candado. Cada asignatura tiene sus niveles: empieza con el 1 y, cada vez que gana una
// sesión en su nivel más alto abierto, se acerca al siguiente: con 2 victorias se abre el nivel siguiente y pasa a jugar
// con él («la próxima vez es más difícil»). Puede volver a un nivel más fácil cuando quiera. El nivel más alto posible
// lo fija la familia según la edad (Familia → Dificultad máxima; 3 es lo previsto para 4-5 años y el 4 es un reto extra por si le va muy bien).
// Un nivel N usa N + 1 «opciones» (nivel 1 = 2 … nivel 4 = 5): cada juego decide qué cambia (más opciones, palabras más largas…).
// ---------------------------------------------------------------------------------------------------------------------
import { ajustes } from './ajustes.js';

export const NIVELES = 4;
// Tope de la «dificultad» que reciben los juegos (ctx.opciones): el nivel N da N + 1, de 2 (nivel 1) a 5 (nivel 4).
export const MAX_DIFICULTAD = 5;
export const VICTORIAS_PARA_SUBIR = 2;
const TASA_VICTORIA = 0.7;

/** Opciones (dificultad) de un nivel. `suave` (campo de la asignatura: p. ej. el cuerpo humano): todo un nivel más fácil, así que el nivel 1 y el 2 piden lo mismo. */
export const opcionesDeNivel = (nivel, suave = false) => Math.min(MAX_DIFICULTAD, Math.max(MIN_OPCIONES, nivel + 1 - (suave ? 1 : 0)));
export const nivelMaximo = () => Math.min(NIVELES, Math.max(1, ajustes().nivelMaximo ?? NIVELES));

// Una asignatura está «completada» cuando se han ganado todos los niveles previstos para su edad (del 1 al 3; el 4 es un extra)
// o, si la familia ha bajado el máximo, todos hasta ese máximo. Sirve para abrir las asignaturas que lo piden (`requiere`).
export const NIVEL_COMPLETO = 3;
export function completada(dif) {
  const tope = Math.min(dif?.maximo ?? nivelMaximo(), NIVEL_COMPLETO);
  return (dif?.ganadas?.[tope] || 0) >= VICTORIAS_PARA_SUBIR;
}

export const registroNuevo = () => ({ elegido: 1, desbloqueado: 1, ganadas: {} });

/** ¿Cuenta como «ganar» una sesión? (al menos 3 preguntas y 7 de cada 10 a la primera). Función pura. */
export function esVictoria(resultados) {
  const validos = resultados.filter((r) => !r.omitido);
  return validos.length >= MIN_RESULTADOS && validos.filter((r) => r.acierto).length / validos.length >= TASA_VICTORIA;
}

/**
 * Aplica una sesión jugada en el nivel `nivel`: devuelve { reg, gana, sube }. Función pura.
 * Solo cuenta la victoria en el nivel más alto abierto; al llegar a VICTORIAS_PARA_SUBIR se abre el siguiente (hasta `max`).
 */
export function aplicarSesion(reg, resultados, nivel, max = NIVELES, { conPista = false } = {}) {
  const nuevo = { ...reg, ganadas: { ...(reg.ganadas || {}) } };
  // Pedir una pista (💡) durante la sesión hace que no cuente como victoria: no se sube de nivel con ayuda.
  const gana = !conPista && esVictoria(resultados);
  let sube = false;
  if (gana) {
    nuevo.ganadas[nivel] = (nuevo.ganadas[nivel] || 0) + 1;
    if (nivel === nuevo.desbloqueado && nivel < max && nuevo.ganadas[nivel] >= VICTORIAS_PARA_SUBIR) {
      nuevo.desbloqueado = nivel + 1;
      nuevo.elegido = nivel + 1; // la próxima vez, el nivel nuevo
      sube = true;
    }
  }
  return { reg: nuevo, gana, sube };
}

/** Datos guardados antes de existir los niveles visibles (opciones 2-4) pasan a un nivel abierto equivalente. Pura. */
export function migrar(reg, opcionesGuardadas) {
  if (reg) return reg;
  const n = opcionesGuardadas ? Math.min(NIVELES, Math.max(1, opcionesGuardadas - 1)) : 1;
  return { elegido: n, desbloqueado: n, ganadas: {} };
}

// Cada JUEGO de una asignatura tiene su propio nivel (nota de la familia: «en el juego que se le da bien sube de nivel, en el que le
// cuesta lo repite hasta que lo consiga»). Se guarda con la clave «asignatura/juego» en el mismo registro `dificultad`; el registro
// antiguo de la asignatura (sin juego) se queda como punto de partida: un juego que nunca se ha jugado empieza en el nivel que ya tenía.
export const claveNivel = (asignatura, juego = null) => (juego ? `${asignatura}/${juego}` : asignatura);

/** Registro de un juego: el suyo si existe y, si no, uno nuevo que parte del nivel de la asignatura (sin victorias). Pura. */
export function registroDeJuego(guardado, base) {
  return guardado ? { elegido: guardado.elegido, desbloqueado: guardado.desbloqueado, ganadas: { ...(guardado.ganadas || {}) } }
    : { elegido: base.elegido, desbloqueado: base.desbloqueado, ganadas: {} };
}

/** Ajusta un registro al nivel máximo actual (lo que la familia permite). Pura. */
export function ajustarAlMaximo(reg, max) {
  const desbloqueado = Math.min(reg.desbloqueado, max);
  return { ...reg, desbloqueado, elegido: Math.min(Math.max(1, reg.elegido), desbloqueado), maximo: max };
}

/** En modo prueba todos los niveles de cada juego están abiertos (nota 5: probar cualquier nivel sin ganar antes los anteriores). */
const abiertoEnPrueba = (reg, max) => (bd.MODO_PRUEBA ? { ...reg, desbloqueado: max } : reg);

/**
 * Resumen de toda la asignatura a partir de TODOS sus juegos (para abrir asignaturas con `requiere`, los trofeos y Familia):
 * el nivel más alto abierto y, por nivel, las victorias del juego que MENOS haya ganado. Es decir, la asignatura está
 * «completada» cuando cada uno de sus juegos ha ganado todos sus niveles. Sin juegos, vale el registro de la asignatura. Pura.
 */
export function resumenDeJuegos(base, registros, max) {
  const todos = registros.length ? registros : [base];
  const ganadas = {};
  for (let n = 1; n <= max; n++) ganadas[n] = Math.min(...todos.map((r) => r.ganadas?.[n] || 0));
  const desbloqueado = Math.min(Math.max(...todos.map((r) => r.desbloqueado)), max);
  const elegido = Math.min(Math.max(...todos.map((r) => r.elegido)), desbloqueado);
  return { elegido, desbloqueado, ganadas, maximo: max };
}

/** Ids de los juegos que de verdad tiene una asignatura (carga los juegos si hace falta). */
export async function idsDeJuegos(asignatura) {
  await cargarJuegosDe([asignatura]);
  return juegosDe(asignatura).map((j) => j.id);
}

async function leerNiveles() {
  return { guardado: (await bd.leer('estado', 'dificultad')) || {}, antiguos: await niveles() };
}

/**
 * Estado de dificultad de una asignatura (sin `juego`: el resumen de todos sus juegos) o de uno de sus juegos,
 * ajustado al nivel máximo actual.
 */
export async function dificultadDe(asignatura, juego = null, juegos = null) {
  const { guardado, antiguos } = await leerNiveles();
  const base = migrar(guardado[asignatura], antiguos[asignatura]);
  const max = nivelMaximo();
  if (juego) return ajustarAlMaximo(abiertoEnPrueba(registroDeJuego(guardado[claveNivel(asignatura, juego)], base), max), max);
  // Lo ganado en la asignatura antes de separar los juegos cuenta para todos (nadie pierde lo que ya tenía).
  const suelo = (r) => ({ ...r, ganadas: Object.fromEntries([...new Set([...Object.keys(r.ganadas || {}), ...Object.keys(base.ganadas || {})])].map((n) => [n, Math.max(r.ganadas?.[n] || 0, base.ganadas?.[n] || 0)])) });
  if (juegos?.length) return resumenDeJuegos(ajustarAlMaximo(base, max), juegos.map((j) => ajustarAlMaximo(suelo(registroDeJuego(guardado[claveNivel(asignatura, j)], base)), max)), max);
  const propios = Object.entries(guardado).filter(([k]) => k.startsWith(`${asignatura}/`)).map(([, r]) => r);
  return propios.length ? resumenDeJuegos(ajustarAlMaximo(base, max), propios.map((r) => ajustarAlMaximo(r, max)), max) : ajustarAlMaximo(base, max);
}

/** Los niveles de varios juegos de una asignatura de una sola vez: { juego: dificultad }. */
export async function dificultadesDeJuegos(asignatura, juegos) {
  const { guardado, antiguos } = await leerNiveles();
  const base = migrar(guardado[asignatura], antiguos[asignatura]);
  const max = nivelMaximo();
  return Object.fromEntries(juegos.map((j) => [j, ajustarAlMaximo(abiertoEnPrueba(registroDeJuego(guardado[claveNivel(asignatura, j)], base), max), max)]));
}

/** Resumen de cada asignatura (objetos de asignatura), con todos sus juegos. */
export async function todasDificultades(asignaturas) {
  return Object.fromEntries(await Promise.all(asignaturas.map(async (a) => [a.id, await dificultadDe(a.id, null, await idsDeJuegos(a))])));
}

async function guardarDificultad(asignatura, reg, juego = null) {
  const guardado = (await bd.leer('estado', 'dificultad')) || {};
  const { maximo, ...limpio } = reg;
  guardado[claveNivel(asignatura, juego)] = limpio;
  await bd.escribir('estado', guardado, 'dificultad');
}

/** Elegir el nivel con el que jugar (solo entre los abiertos). Devuelve el estado nuevo. */
export async function elegirNivel(asignatura, nivel, juego = null) {
  const reg = await dificultadDe(asignatura, juego);
  if (nivel < 1 || nivel > reg.desbloqueado) return reg;
  const nuevo = { ...reg, elegido: nivel };
  await guardarDificultad(asignatura, nuevo, juego);
  return nuevo;
}

/** Opciones (2 a 5) con las que jugar ahora este juego (o la asignatura). */
export async function opcionesActuales(asignatura, juego = null, suave = false) {
  return opcionesDeNivel((await dificultadDe(asignatura, juego)).elegido, suave);
}

/** Tras una sesión: apunta la victoria y abre el nivel siguiente si toca. Devuelve { reg, antes, gana, sube }. */
export async function registrarSesion(asignatura, resultados, { conPista = false, juego = null } = {}) {
  const antes = await dificultadDe(asignatura, juego);
  const r = aplicarSesion(antes, resultados, antes.elegido, antes.maximo, { conPista });
  await guardarDificultad(asignatura, r.reg, juego);
  return { ...r, antes, reg: await dificultadDe(asignatura, juego) };
}
