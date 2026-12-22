// «Encuentra las diferencias»: qué cambia entre las dos láminas (lógica pura; las escenas, en ui/mesa/diferencias-escenas.js).
//
// Una cosa de la escena: { id, e: emoji, x, y, t: tamaño, cambios: ['falta' | 'grande' | 'otro' | 'mueve'], otro: emoji, a: [x, y] }.
// Una parte del fondo: { id, x, y, colores: [el de siempre, el cambiado] }.
export const TAMANO_LAMINA = [400, 340];
export const AUMENTO = 1.6;
export const RADIO_TOQUE = 40;

const barajar = (lista, azar) => {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
};

/** Elige n diferencias de la escena, variadas: { id, tipo, puntos: [dónde en la lámina 1, dónde en la 2], radio }. */
export function elegirDiferencias(escena, n, azar = Math.random) {
  const posibles = barajar([
    ...escena.cosas.flatMap((c) => c.cambios.map((tipo) => ({ c, tipo }))),
    ...escena.partes.map((c) => ({ c, tipo: 'color' })),
  ], azar);
  const dif = [];
  while (dif.length < n) {
    const libres = posibles.filter((p) => !dif.some((d) => d.id === p.c.id));
    if (!libres.length) break;
    // Mientras se pueda, un tipo de cambio que aún no haya salido.
    const { c, tipo } = libres.find((p) => !dif.some((d) => d.tipo === p.tipo)) || libres[0];
    dif.push({ id: c.id, tipo, puntos: [[c.x, c.y], tipo === 'mueve' ? c.a : [c.x, c.y]], radio: Math.max(RADIO_TOQUE, ((c.t || 0) / 2) * (tipo === 'grande' ? AUMENTO : 1)) });
  }
  return dif;
}

/** La cosa tal como sale en la segunda lámina (null = no está). */
export function cosaCambiada(c, dif) {
  const d = dif.find((x) => x.id === c.id);
  if (!d) return c;
  if (d.tipo === 'falta') return null;
  if (d.tipo === 'grande') return { ...c, t: c.t * AUMENTO };
  if (d.tipo === 'otro') return { ...c, e: c.otro };
  if (d.tipo === 'mueve') return { ...c, x: c.a[0], y: c.a[1] };
  return c;
}

/** La diferencia (sin encontrar) más cercana al toque, o null. Vale tocar en cualquiera de los dos sitios de algo que se ha movido. */
export function diferenciaTocada(dif, encontradas, x, y) {
  let mejor = null;
  for (const d of dif) {
    if (encontradas.has(d.id)) continue;
    const lejos = Math.min(...d.puntos.map(([a, b]) => Math.hypot(a - x, b - y)));
    if (lejos <= d.radio && (!mejor || lejos < mejor.lejos)) mejor = { d, lejos };
  }
  return mejor?.d || null;
}
