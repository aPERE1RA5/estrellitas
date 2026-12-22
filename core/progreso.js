// Progreso por ítem guardado en IndexedDB.
import * as bd from './db.js';
import { actualizar, registroNuevo, dominado, tasaFallo } from './repaso.js';
import { apuntar, hoy } from './diario.js';

export const idRegistro = (asignatura, item) => `${asignatura}/${item}`;

/**
 * Guarda el resultado de un ítem.
 * resultado: { asignatura, item, acierto (a la primera), confusiones: [idItem] }
 */
export function registrar({ asignatura, item, acierto, confusiones = [] }) {
  const id = idRegistro(asignatura, item);
  return bd.enSerie(`progreso/${id}`, async () => {
    const reg = (await bd.leer('progreso', id)) || registroNuevo(asignatura, item);
    const nuevo = !reg.fecha;
    const antes = dominado(reg);
    actualizar(reg, acierto);
    for (const c of confusiones) reg.confusiones[c] = (reg.confusiones[c] || 0) + 1;
    await bd.escribir('progreso', reg);
    apuntar(hoy(), { tema: id, acierto, nuevo, dominado: !antes && dominado(reg) }); // para el resumen semanal
    return reg;
  });
}

/** Mapa id -> registro con todo el progreso. */
export async function mapa() {
  const regs = await bd.todos('progreso');
  return new Map(regs.map((r) => [r.id, r]));
}

/**
 * Resumen por asignatura.
 * Devuelve { vistos, total, dominados, aciertos, fallos, porcentaje }
 * porcentaje = % de ítems dominados (lo que mejor refleja "lo sabe").
 */
export function resumenAsignatura(asignatura, regs) {
  const total = asignatura.items.length;
  let vistos = 0, dominados = 0, aciertos = 0, fallos = 0;
  for (const it of asignatura.items) {
    const r = regs.get(idRegistro(asignatura.id, it.id));
    if (!r) continue;
    vistos++;
    if (dominado(r)) dominados++;
    aciertos += r.aciertos;
    fallos += r.fallos;
  }
  return {
    total, vistos, dominados, aciertos, fallos,
    porcentaje: total ? Math.round((dominados / total) * 100) : 0,
    acierto: aciertos + fallos ? Math.round((aciertos / (aciertos + fallos)) * 100) : null,
  };
}

/** Ítems que más cuestan (con al menos 2 intentos y algún fallo), de peor a mejor. */
export function masDificiles(regs, n = 8) {
  return [...regs.values()]
    .filter((r) => r.fallos > 0 && r.aciertos + r.fallos >= 2)
    .sort((a, b) => tasaFallo(b) - tasaFallo(a) || b.fallos - a.fallos)
    .slice(0, n);
}

