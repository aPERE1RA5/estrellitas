// Aviso para los mayores cuando la tablet no está guardando (la base de datos no se abre o no queda espacio).
// Es una franja pequeña abajo: no tapa el juego, no corta a la niña y no lleva voz (ella no puede arreglarlo).
import { el, boton } from './dom.js';
import { guardadoDisponible } from '../core/db.js';
import { decir } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';
import { confeti, hayEfectos } from './efectos.js';

let franja = null;

export function avisarFalloGuardado(texto = 'Para los mayores: la tablet no está guardando los avances. Mira si queda espacio libre y vuelve a abrir la app.') {
  if (franja?.isConnected) return; // una a la vez
  franja = el('div.aviso-guardado', { role: 'status' }, el('span', {}, `⚠️ ${texto}`),
    boton('✖️', () => franja.remove(), { clase: 'mini', etiqueta: 'Cerrar aviso' }));
  document.body.append(franja);
}

/** Al arrancar: si la base de datos no se ha podido abrir, se dice. */
export function comprobarGuardado() {
  if (!guardadoDisponible()) avisarFalloGuardado('Para los mayores: no se puede guardar en esta tablet ahora mismo. Lo que haga hoy se perderá al cerrar la app. Ciérrala del todo y vuelve a abrirla.');
}

/** Guarda un cuadro y lo celebra; si no se puede (sin espacio), no lo celebra: se lo dice a ella con calma y avisa a los mayores. */
export async function guardarCuadro(guardar, { comun, lienzo }) {
  try {
    await guardar();
  } catch (e) {
    console.error('No se pudo guardar el cuadro', e);
    avisarFalloGuardado('Para los mayores: el cuadro no se ha podido guardar. Mira si queda espacio libre en la tablet.');
    await decir(comun.cuadroNoGuardado);
    return false;
  }
  sonar('acierto');
  if (hayEfectos()) confeti(lienzo, { cantidad: 22 });
  await decir(comun.pintarGuardado);
  return true;
}
