// Arrastrar un elemento con el dedo, el ratón o el S Pen (lo usan «contar», «clasificar» y «palabras»).
//
// Mientras se arrastra, el elemento pasa a `position: fixed` (clase `arrastrando`) y sigue al puntero;
// su hueco original no cambia de tamaño porque el elemento sigue dentro de su contenedor.
// Al soltar se llama a `alSoltar(evento, { movido })`: el juego decide dónde queda.
// Un toque sin mover (movido = false) también llega: así se puede jugar sin arrastrar.
import { esPalma } from './lapiz.js';

const UMBRAL_MOVIMIENTO = 8; // píxeles para considerar que se ha arrastrado (y no solo tocado)

/**
 * opciones: { puede(): boolean (¿se puede coger ahora?), alSoltar(ev, { movido }) }
 * No usar `transform`, `translate`, `scale` ni `rotate` en los contenedores del elemento: rompería `position: fixed`.
 */
export function arrastrable(nodo, { puede = () => true, alSoltar }) {
  nodo.addEventListener('pointerdown', (e) => {
    if (!puede() || esPalma(e) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    nodo.setPointerCapture(e.pointerId);
    const r = nodo.getBoundingClientRect();
    const dx = e.clientX - r.left;
    const dy = e.clientY - r.top;
    const [x0, y0] = [e.clientX, e.clientY];
    let movido = false;
    const estiloPrevio = nodo.style.cssText; // lo propio del elemento (p. ej. su imagen de fondo) no se pierde al soltar
    nodo.classList.add('arrastrando');
    Object.assign(nodo.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${r.left}px`, top: `${r.top}px` });

    const mover = (ev) => {
      movido ||= Math.hypot(ev.clientX - x0, ev.clientY - y0) > UMBRAL_MOVIMIENTO;
      nodo.style.left = `${ev.clientX - dx}px`;
      nodo.style.top = `${ev.clientY - dy}px`;
    };
    const soltar = (ev) => {
      nodo.removeEventListener('pointermove', mover);
      nodo.removeEventListener('pointerup', soltar);
      nodo.removeEventListener('pointercancel', soltar);
      nodo.classList.remove('arrastrando');
      nodo.style.cssText = estiloPrevio;
      alSoltar(ev, { movido });
    };
    nodo.addEventListener('pointermove', mover);
    nodo.addEventListener('pointerup', soltar);
    nodo.addEventListener('pointercancel', soltar);
  });
}

/** ¿Está el puntero del evento dentro del rectángulo de ese elemento? */
export function dentroDe(ev, nodo, margen = 0) {
  const c = nodo.getBoundingClientRect();
  return ev.clientX >= c.left - margen && ev.clientX <= c.right + margen
    && ev.clientY >= c.top - margen && ev.clientY <= c.bottom + margen;
}
