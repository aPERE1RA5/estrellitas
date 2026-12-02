// Bloques de construcción: piezas de colores y formas que se arrastran (o se tocan) hasta una o varias
// columnas y caen apilándose, como bloques de madera. Lo usan el juego «construir» y el taller (construir libre).
//
// crearObra({ columnas, alto, alSoltar(pieza, columna) → boolean }) crea el «suelo» con sus columnas.
// crearPieza(tipo) crea una pieza para la bandeja; ponerBloque(columna, tipo) apila un bloque.
// tipo = { color: '#e53935', forma: 'cubo' | 'tejado' | 'arco' | 'ventana' | 'estrella', id? }
import { el, svg } from './dom.js';
import { arrastrable, dentroDe } from './arrastrar.js';

export const FORMAS_BLOQUE = ['cubo', 'ventana', 'arco', 'tejado', 'estrella'];

const DIBUJOS = {
  cubo: () => [svg('rect', { x: 3, y: 3, width: 94, height: 94, rx: 12, class: 'b-cuerpo' }),
    svg('rect', { x: 14, y: 12, width: 40, height: 10, rx: 5, class: 'b-brillo' })],
  ventana: () => [svg('rect', { x: 3, y: 3, width: 94, height: 94, rx: 12, class: 'b-cuerpo' }),
    svg('rect', { x: 30, y: 28, width: 40, height: 44, rx: 6, class: 'b-hueco' })],
  arco: () => [svg('path', { d: 'M3 97V15Q3 3 15 3H85Q97 3 97 15V97H70V62A20 20 0 0 0 30 62V97Z', class: 'b-cuerpo' })],
  tejado: () => [svg('path', { d: 'M50 4L97 97H3Z', class: 'b-cuerpo', 'stroke-linejoin': 'round' })],
  estrella: () => [svg('path', { d: 'M50 4L62 36L96 37L69 58L79 92L50 72L21 92L31 58L4 37L38 36Z', class: 'b-cuerpo', 'stroke-linejoin': 'round' })],
};

/** Dibujo de un bloque (SVG 100×100) de ese tipo. */
export function dibujoBloque(tipo) {
  const s = svg('svg', { viewBox: '0 0 100 100', class: `bloque-dibujo forma-${tipo.forma || 'cubo'}`, 'aria-hidden': 'true' },
    ...(DIBUJOS[tipo.forma] || DIBUJOS.cubo)());
  s.style.setProperty('--c', tipo.color);
  return s;
}

/** Bloque ya colocado en una columna. */
export function crearBloque(tipo) {
  const b = el('div.bloque', dibujoBloque(tipo));
  b.dataset.color = tipo.id || tipo.color; // lo usa la prueba automática
  b.dataset.forma = tipo.forma || 'cubo';
  return b;
}

/**
 * Suelo con columnas. alSoltar(tipo, columna) decide si el bloque se queda (true) o vuelve a la bandeja.
 * Devuelve { nodo, columnas: [nodo], ponerBloque(i, tipo), alturas() }.
 */
export function crearObra({ columnas = 1, alto = 10, alTocarBloque } = {}) {
  const cols = Array.from({ length: columnas }, (_, i) => {
    const c = el('div.columna-obra');
    c.dataset.columna = i;
    return c;
  });
  const nodo = el('div.obra', { style: { '--cols': columnas, '--alto': alto } }, el('div.columnas-obra', cols), el('div.suelo-obra'));
  const ponerBloque = (i, tipo) => {
    const b = crearBloque(tipo);
    b.addEventListener('click', () => alTocarBloque?.(b, i));
    cols[i].append(b);
    return b;
  };
  return { nodo, columnas: cols, ponerBloque, alturas: () => cols.map((c) => c.childElementCount) };
}

/**
 * Pieza de la bandeja (no se gasta: al soltarla en una columna aparece un bloque igual y ella vuelve).
 * soltar(tipo, ev, { movido }) decide qué hacer.
 */
export function crearPieza(tipo, soltar) {
  const p = el('div.pieza-bloque', dibujoBloque(tipo));
  p.dataset.color = tipo.id || tipo.color; // lo usa la prueba automática
  p.dataset.forma = tipo.forma || 'cubo';
  arrastrable(p, { alSoltar: (ev, o) => soltar(tipo, ev, o, p) });
  return p;
}

/** Columna (índice) bajo el puntero al soltar, o -1. */
export const columnaBajo = (ev, columnas, margen = 30) => columnas.findIndex((c) => dentroDe(ev, c, margen));
