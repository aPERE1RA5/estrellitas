// Diario de práctica: qué ha practicado cada día y cuánto rato (para el resumen semanal de Familia). Solo en la tablet.
// estado/diario = { 'AAAA-MM-DD': { s: segundos, t: { 'vocales/a': [a la primera, con ayuda] }, n: [temas nuevos], d: [recién dominados] } }
import * as bd from './db.js';
import { dominado, tasaFallo } from './repaso.js';

export const DIAS_GUARDADOS = 35;

/** Fecha local AAAA-MM-DD (el día cambia a medianoche de la tablet). */
export const hoy = (fecha = new Date()) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

/** Las `n` fechas que acaban en `ultima`, de la más antigua a la más nueva. Función pura. */
export function diasHasta(ultima, n = 7) {
  const [a, m, d] = ultima.split('-').map(Number);
  return Array.from({ length: n }, (_, k) => hoy(new Date(a, m - 1, d - (n - 1 - k), 12))); // a mediodía: el cambio de hora no salta un día
}

/** Añade algo a un día y olvida los más antiguos. Función pura: devuelve un diario nuevo. */
export function anotar(diario, fecha, { segundos, tema, acierto, nuevo, dominado: domina }) {
  const antes = diario?.[fecha] || {};
  const dia = { s: antes.s || 0, t: { ...antes.t }, n: [...(antes.n || [])], d: [...(antes.d || [])] };
  if (segundos) dia.s = Math.max(dia.s, segundos); // el contador del día ya viene sumado
  if (tema) {
    const [a, f] = dia.t[tema] || [0, 0];
    dia.t[tema] = acierto ? [a + 1, f] : [a, f + 1];
    if (nuevo && !dia.n.includes(tema)) dia.n.push(tema);
    if (domina && !dia.d.includes(tema)) dia.d.push(tema);
  }
  const todo = { ...diario, [fecha]: dia };
  return Object.fromEntries(Object.keys(todo).sort().slice(-DIAS_GUARDADOS).map((k) => [k, todo[k]]));
}

export const leerDiario = async () => (await bd.leer('estado', 'diario')) || {};

/** Lo apunta sin molestar: si no se puede guardar, solo falta en el resumen (el progreso va aparte). */
export const apuntar = (fecha, datos) => bd.enSerie('estado/diario', async () => {
  await bd.escribir('estado', anotar(await leerDiario(), fecha, datos), 'diario');
}).catch((e) => console.warn('Diario', e));

/**
 * Los últimos 7 días. Función pura: { dias: [{ fecha, minutos }], minutos, diasJugados, preguntas, aLaPrimera,
 * asignaturas: [{ id, preguntas }] (más practicada primero), nuevos, dominados, refuerzo: [temas que conviene repasar] }.
 */
export function resumenSemana({ diario, regs, fecha, segundosHoy = 0 }) {
  const fechas = diasHasta(fecha);
  const segundos = (f) => (f === fecha ? Math.max(segundosHoy, diario[f]?.s || 0) : diario[f]?.s || 0);
  const temas = new Map();
  for (const f of fechas) for (const [id, [a, b]] of Object.entries(diario[f]?.t || {})) {
    const x = temas.get(id) || { aciertos: 0, fallos: 0 };
    temas.set(id, { aciertos: x.aciertos + a, fallos: x.fallos + b });
  }
  const porAsignatura = new Map();
  let aLaPrimera = 0;
  let preguntas = 0;
  for (const [id, { aciertos, fallos }] of temas) {
    const asig = id.split('/')[0];
    porAsignatura.set(asig, (porAsignatura.get(asig) || 0) + aciertos + fallos);
    aLaPrimera += aciertos;
    preguntas += aciertos + fallos;
  }
  const juntar = (k) => [...new Set(fechas.flatMap((f) => diario[f]?.[k] || []))];
  // Lo que esta semana le ha costado y aún no domina; si no hay nada, lo que más le cuesta de siempre.
  const pendiente = (id) => !dominado(regs.get(id));
  const peores = (lista) => lista.filter(([id, x]) => x.fallos && pendiente(id) && tasaFallo(x) > 0.4)
    .sort(([, a], [, b]) => tasaFallo(b) - tasaFallo(a) || b.fallos - a.fallos).slice(0, 3).map(([id]) => id);
  const deLaSemana = peores([...temas]);
  return {
    dias: fechas.map((f) => ({ fecha: f, minutos: Math.round(segundos(f) / 60) })),
    minutos: Math.round(fechas.reduce((n, f) => n + segundos(f), 0) / 60),
    diasJugados: fechas.filter((f) => segundos(f) >= 60 || Object.keys(diario[f]?.t || {}).length).length,
    preguntas, aLaPrimera,
    asignaturas: [...porAsignatura].map(([id, n]) => ({ id, preguntas: n })).sort((a, b) => b.preguntas - a.preguntas),
    nuevos: juntar('n'),
    dominados: juntar('d').filter((id) => !pendiente(id)),
    refuerzo: deLaSemana.length ? deLaSemana : peores([...regs]),
  };
}
