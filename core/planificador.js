// Decide qué ítems se preguntan en una sesión, usando el repaso adaptativo.
import { elegir } from './repaso.js';
import { idRegistro } from './progreso.js';

const candidatosDe = (asignatura, regs) =>
  asignatura.items.map((item) => ({ asignatura, item, reg: regs.get(idRegistro(asignatura.id, item.id)) }));

/**
 * Sesión de una asignatura: n preguntas priorizando lo que toca repasar.
 * Opciones (las pide el juego): solo = conjunto de ids de ítems válidos para ese juego;
 * clave = función que agrupa ítems que no pueden estar juntos (solo uno de cada grupo);
 * unicos = que ningún ítem se repita (entonces n no pasa del número de ítems válidos).
 */
export function planAsignatura(asignatura, regs, n, { solo, unicos, clave } = {}) {
  let candidatos = candidatosDe(asignatura, regs);
  if (solo) candidatos = candidatos.filter((c) => solo.has(c.item.id));
  // clave(item) = lo que no puede repetirse en la sesión (p. ej. la inicial: dos palabras con la P se confundirían): uno al azar de cada grupo.
  if (clave) {
    const grupos = new Map();
    for (const c of candidatos) grupos.set(clave(c.item), [...(grupos.get(clave(c.item)) || []), c]);
    candidatos = [...grupos.values()].map((g) => g[Math.floor(Math.random() * g.length)]);
    unicos = true;
  }
  if (unicos) n = Math.min(n, candidatos.length);
  return elegir(candidatos, n).map(({ asignatura, item }) => ({ asignatura, item }));
}

/**
 * "Repaso inteligente": mezcla ítems ya vistos de todas las asignaturas
 * (lo que más falla y lo que toca repasar). Si aún hay poco visto,
 * completa con ítems nuevos de la primera asignatura.
 */
export function planRepaso(asignaturas, regs, n) {
  const todos = asignaturas.flatMap((a) => candidatosDe(a, regs));
  let candidatos = todos.filter((c) => c.reg);
  if (candidatos.length < n && asignaturas.length) {
    candidatos = [...candidatos, ...candidatosDe(asignaturas[0], regs).filter((c) => !c.reg)];
  }
  const plan = elegir(candidatos, n).map(({ asignatura, item }) => ({ asignatura, item }));
  // Agrupar por asignatura (cada grupo lo juega un mismo juego), manteniendo variedad.
  const orden = [...new Set(plan.map((p) => p.asignatura.id))];
  return orden.flatMap((id) => plan.filter((p) => p.asignatura.id === id));
}
