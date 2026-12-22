// Niveles de cada juego (1 a 4): qué nivel toca, cuándo se abre el siguiente y cuándo se da por ganada una asignatura.
import * as bd from './db.js';
import { cargarJuegosDe, juegosDe } from '../games/indice.js';

export const MIN_OPCIONES = 2;
const MIN_RESULTADOS = 3; // con menos preguntas no cuenta como ganar (p. ej. un repaso mezclado), salvo que el nivel no tenga más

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
// NIVELES VISIBLES (1 a 4) con candado. Cada juego de una asignatura tiene sus niveles: empieza con el 1 y, cada vez que gana una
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
const TASA_VICTORIA = 2 / 3; // dos de cada tres (con 3 preguntas, 2; con 5, 4)

/** Opciones (dificultad) de un nivel. `suave` (campo de la asignatura: p. ej. el cuerpo humano): todo un nivel más fácil, así que el nivel 1 y el 2 piden lo mismo. */
export const opcionesDeNivel = (nivel, suave = false) => Math.min(MAX_DIFICULTAD, Math.max(MIN_OPCIONES, nivel + 1 - (suave ? 1 : 0)));
export const nivelMaximo = () => Math.min(NIVELES, Math.max(1, ajustes().nivelMaximo ?? NIVELES));

// Una asignatura está «completada» (medalla 🏅) cuando se ha ganado una vez el nivel 3 en todos sus juegos (el 4 es un extra) o, si la
// familia ha bajado el máximo, el nivel de ese máximo.
export const NIVEL_COMPLETO = 3;
const nivelDeMedalla = (dif) => Math.min(dif?.maximo ?? nivelMaximo(), NIVEL_COMPLETO);
export function completada(dif) {
  const tope = nivelDeMedalla(dif);
  return (dif?.ganadas?.[tope] || 0) >= 1;
}
/**
 * Cuánto falta para la medalla, con los juegos de la asignatura ({ juego: dificultad }): { nivel, total, ganados, faltan: [{ juego, nivel }] }
 * (`nivel` de cada juego = por cuál va). `faltan` vacío = `completada`. Función pura.
 */
export function faltaParaMedalla(juegos) {
  const todos = Object.entries(juegos);
  const faltan = todos.filter(([, d]) => !completada(d)).map(([juego, d]) => ({ juego, nivel: Math.min(d.desbloqueado, nivelDeMedalla(d)) }))
    .sort((a, b) => b.nivel - a.nivel); // los que están más cerca, primero
  return { nivel: todos.length ? nivelDeMedalla(todos[0][1]) : NIVEL_COMPLETO, total: todos.length, ganados: todos.length - faltan.length, faltan };
}
/**
 * De lo que le falta por ganar ([{ id, tipo, hechos, total }]), lo que tiene más avanzado (a igualdad, lo que menos le falta); null si
 * no ha empezado ninguno. Función pura.
 */
export function masCercaDeTrofeo(pendientes) {
  return pendientes.filter((x) => x.hechos > 0 && x.total > 0)
    .sort((a, b) => b.hechos / b.total - a.hechos / a.total || (a.total - a.hechos) - (b.total - b.hechos))[0] || null;
}
// Las asignaturas que piden otras (`requiere`) se abren antes: basta con superar el nivel 2 en todos los juegos de las que piden.
export const NIVEL_PARA_ABRIR = 2;
export function abreOtras(dif) {
  const tope = Math.min(dif?.maximo ?? nivelMaximo(), NIVEL_PARA_ABRIR);
  return (dif?.ganadas?.[tope] || 0) >= VICTORIAS_PARA_SUBIR;
}

export const registroNuevo = () => ({ elegido: 1, desbloqueado: 1, ganadas: {} });

/**
 * ¿Cuenta como «ganar» una sesión? (al menos `minimo` preguntas y 2 de cada 3 sabidas). Función pura.
 * `neutro`: resuelto sin que se pueda decir si lo sabe (una pareja de la memoria que costó encontrar): no impide ganar.
 */
export function esVictoria(resultados, minimo = MIN_RESULTADOS) {
  const validos = resultados.filter((r) => !r.omitido);
  return validos.length >= Math.max(1, minimo) && validos.filter((r) => r.acierto || r.neutro).length / validos.length >= TASA_VICTORIA - 1e-9;
}

/**
 * Aplica una sesión jugada en el nivel `nivel`: devuelve { reg, gana, sube }. Función pura.
 * Solo cuenta la victoria en el nivel más alto abierto; al llegar a VICTORIAS_PARA_SUBIR se abre el siguiente (hasta `max`).
 */
export function aplicarSesion(reg, resultados, nivel, max = NIVELES, { conPista = false, minimo } = {}) {
  const nuevo = { ...reg, ganadas: { ...(reg.ganadas || {}) } };
  // Pedir una pista (💡) durante la sesión hace que no cuente como victoria: no se sube de nivel con ayuda.
  const gana = !conPista && esVictoria(resultados, minimo);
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

/** Lo que de verdad lleva ganado un juego: lo ganado en la asignatura antes de separar los juegos cuenta para todos (nadie pierde lo que ya tenía). Pura. */
function ganadoPorJuego(guardado, base, max) {
  const r = registroDeJuego(guardado, base);
  const ganadas = Object.fromEntries([...new Set([...Object.keys(r.ganadas), ...Object.keys(base.ganadas || {})])].map((n) => [n, Math.max(r.ganadas[n] || 0, base.ganadas?.[n] || 0)]));
  return ajustarAlMaximo({ ...r, ganadas }, max);
}

/** Qué lleva ganado cada juego de cada asignatura, con lo mismo que decide la medalla: { asignatura: { juego: dificultad } }. */
export async function ganadoDeTodas(asignaturas) {
  const { guardado, antiguos } = await leerNiveles();
  const max = nivelMaximo();
  return Object.fromEntries(await Promise.all(asignaturas.map(async (a) => {
    const base = migrar(guardado[a.id], antiguos[a.id]);
    return [a.id, Object.fromEntries((await idsDeJuegos(a)).map((j) => [j, ganadoPorJuego(guardado[claveNivel(a.id, j)], base, max)]))];
  })));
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
  if (juegos?.length) return resumenDeJuegos(ajustarAlMaximo(base, max), juegos.map((j) => ganadoPorJuego(guardado[claveNivel(asignatura, j)], base, max)), max);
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

/** Lo que se guarda: el registro nuevo sin perder niveles que ya estaban abiertos (la «Dificultad máxima» solo limita lo que se ve). Pura. */
export function fusionarRegistro(anterior, { maximo, ...nuevo }) {
  return { ...nuevo, desbloqueado: Math.max(nuevo.desbloqueado, Math.min(NIVELES, anterior?.desbloqueado || 1)) };
}

async function guardarDificultad(asignatura, reg, juego = null) {
  const { guardado, antiguos } = await leerNiveles();
  const clave = claveNivel(asignatura, juego);
  guardado[clave] = fusionarRegistro(guardado[clave] || migrar(guardado[asignatura], antiguos[asignatura]), reg);
  await bd.escribir('estado', guardado, 'dificultad');
}
const enTurno = (tarea) => bd.enSerie('dificultad', tarea);

/** Elegir el nivel con el que jugar (solo entre los abiertos). Devuelve el estado nuevo. */
export const elegirNivel = (asignatura, nivel, juego = null) => enTurno(async () => {
  const reg = await dificultadDe(asignatura, juego);
  if (nivel < 1 || nivel > reg.desbloqueado) return reg;
  const nuevo = { ...reg, elegido: nivel };
  await guardarDificultad(asignatura, nuevo, juego);
  return nuevo;
});

/** Opciones (2 a 5) con las que jugar ahora este juego (o la asignatura). */
export async function opcionesActuales(asignatura, juego = null, suave = false) {
  return opcionesDeNivel((await dificultadDe(asignatura, juego)).elegido, suave);
}

/** Tras una sesión: apunta la victoria y abre el nivel siguiente si toca. Devuelve { reg, antes, gana, sube }. */
export const registrarSesion = (asignatura, resultados, { conPista = false, juego = null, minimo } = {}) => enTurno(async () => {
  const antes = await dificultadDe(asignatura, juego);
  const r = aplicarSesion(antes, resultados, antes.elegido, antes.maximo, { conPista, minimo });
  await guardarDificultad(asignatura, r.reg, juego);
  return { ...r, antes, reg: await dificultadDe(asignatura, juego) };
});
