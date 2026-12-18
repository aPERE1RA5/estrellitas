// Dibujos propios del cuerpo humano (músculos, huesos y órganos) y de las caritas de las emociones, todo en SVG.
//
// Cada figura tiene una silueta y sus piezas (`PIEZAS`): cada pieza son una o dos formas (las que van de dos en dos, como los
// bíceps, son dos formas con el mismo nombre). El juego «muñeco» las arrastra a sus huecos; el visual «pieza» enseña una
// figurita con esa pieza de color; las minilecciones las iluminan. Si la familia sube la imagen `cuerpo-<figura>` (Mis imágenes →
// Cuerpo humano), cada pieza se «recorta» de ella con la forma de aquí (no hace falta que coincida al milímetro).
// Las caritas (`CARAS`) se montan con tres piezas: cejas, ojos y boca.
import { svg } from './dom.js';

// --- Formas básicas: devuelven { d, x, y, w, h } (la caja que ocupan, para colocar y medir) ---
const capsula = (x1, y1, x2, y2, r) => {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = (-(y2 - y1) / l) * r;
  const ny = ((x2 - x1) / l) * r;
  return {
    d: `M${x1 + nx} ${y1 + ny}L${x2 + nx} ${y2 + ny}A${r} ${r} 0 0 0 ${x2 - nx} ${y2 - ny}L${x1 - nx} ${y1 - ny}A${r} ${r} 0 0 0 ${x1 + nx} ${y1 + ny}Z`,
    x: Math.min(x1, x2) - r, y: Math.min(y1, y2) - r, w: Math.abs(x2 - x1) + 2 * r, h: Math.abs(y2 - y1) + 2 * r,
  };
};
const ovalo = (cx, cy, rx, ry) => ({ d: `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`, x: cx - rx, y: cy - ry, w: 2 * rx, h: 2 * ry });
const caja = (x, y, w, h, r) => ({
  d: `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`,
  x, y, w, h,
});
const CORAZON = { d: 'M100 142C84 130 78 120 78 111C78 102 84 98 90 98C95 98 99 101 100 105C101 101 105 98 110 98C116 98 122 102 122 111C122 120 116 130 100 142Z', x: 78, y: 98, w: 44, h: 44 };

/** Silueta común (de pie, de frente): cabeza, cuello, tronco, brazos, piernas y pies. */
const SILUETA = [
  ovalo(100, 40, 28, 30), caja(90, 66, 20, 22, 6), caja(62, 84, 76, 136, 24),
  capsula(54, 104, 36, 200, 12), capsula(146, 104, 164, 200, 12),
  capsula(86, 226, 82, 348, 17), capsula(114, 226, 118, 348, 17), ovalo(76, 364, 22, 10), ovalo(124, 364, 22, 10),
];

/**
 * Las figuras: `vista` es la parte del dibujo que se enseña (x, y, ancho, alto); `silueta`, si se ve entera o solo cabeza y tronco;
 * cada pieza lleva su `color` y sus `partes` (una o dos formas).
 */
export const FIGURAS = {
  musculos: {
    nombre: 'Músculos', vista: [0, 0, 200, 380], color: '#e57373',
    piezas: {
      hombros: { color: '#ef9a9a', partes: [ovalo(56, 104, 16, 15), ovalo(144, 104, 16, 15)] },
      pectoral: { color: '#e57373', partes: [ovalo(84, 118, 16, 17), ovalo(116, 118, 16, 17)] },
      abdominales: { color: '#ff8a65', partes: [caja(80, 142, 40, 62, 10)] },
      biceps: { color: '#d84343', partes: [capsula(51, 120, 46, 152, 9), capsula(149, 120, 154, 152, 9)] },
      antebrazo: { color: '#ffb74d', partes: [capsula(44, 166, 39, 196, 8), capsula(156, 166, 161, 196, 8)] },
      muslo: { color: '#f06292', partes: [capsula(87, 236, 85, 290, 14), capsula(113, 236, 115, 290, 14)] },
      gemelo: { color: '#ba68c8', partes: [capsula(83, 304, 82, 338, 12), capsula(117, 304, 118, 338, 12)] },
    },
  },
  huesos: {
    nombre: 'Huesos', vista: [0, 0, 200, 380], color: '#d7c9a6',
    piezas: {
      craneo: { color: '#e0d6bd', partes: [ovalo(100, 38, 25, 27)] },
      columna: { color: '#c9b98f', partes: [capsula(100, 92, 100, 196, 6)] },
      costillas: { color: '#ece3cc', partes: [ovalo(83, 124, 15, 28), ovalo(117, 124, 15, 28)] },
      pelvis: { color: '#bfae82', partes: [caja(72, 198, 56, 28, 12)] },
      humero: { color: '#d9b08c', partes: [capsula(52, 114, 46, 156, 7), capsula(148, 114, 154, 156, 7)] },
      femur: { color: '#c5cae9', partes: [capsula(87, 238, 85, 292, 9), capsula(113, 238, 115, 292, 9)] },
      tibia: { color: '#a5d6a7', partes: [capsula(83, 304, 82, 346, 8), capsula(117, 304, 118, 346, 8)] },
    },
  },
  organos: {
    nombre: 'Órganos', vista: [40, 4, 120, 224], color: '#f48fb1', silueta: 'tronco',
    piezas: {
      cerebro: { color: '#f8bbd0', partes: [ovalo(100, 34, 21, 16)] },
      pulmones: { color: '#90caf9', partes: [ovalo(79, 120, 14, 26), ovalo(121, 120, 14, 26)] },
      corazon: { color: '#ef5350', partes: [CORAZON] },
      higado: { color: '#a1887f', partes: [ovalo(86, 164, 17, 9)] },
      estomago: { color: '#ffb74d', partes: [ovalo(116, 164, 14, 10)] },
      intestinos: { color: '#f48fb1', partes: [caja(78, 178, 44, 36, 16)] },
    },
  },
};
export const IDS_FIGURAS = Object.keys(FIGURAS);

/** Todas las piezas con su figura: [{ id, figura, color, partes }] (los ids no se repiten entre figuras). */
export const TODAS_LAS_PIEZAS = IDS_FIGURAS.flatMap((figura) => Object.entries(FIGURAS[figura].piezas).map(([id, p]) => ({ id, figura, ...p })));
export const figuraDe = (idPieza) => TODAS_LAS_PIEZAS.find((p) => p.id === idPieza)?.figura || null;

let contador = 0;
const grosor = (v) => v[2] / 80; // el trazo crece con el tamaño de la vista

function formaSilueta(figura) {
  const f = FIGURAS[figura];
  const formas = f.silueta === 'tronco' ? [SILUETA[0], SILUETA[1], SILUETA[2]] : SILUETA;
  return formas.map((s) => svg('path', { d: s.d, class: 'silueta-cuerpo' }));
}

/**
 * La figura con sus huecos. Devuelve { nodo, huecos: [{ id, k, nodo }] } (cada hueco es un <path>; los pares llevan k = 0 y 1).
 * `ayuda`: 'color' (el hueco lleva el color de su pieza) o 'contorno' (solo el borde).
 */
export function crearFigura(figura, { ayuda = 'contorno' } = {}) {
  const f = FIGURAS[figura];
  const huecos = [];
  const nodo = svg('svg', { viewBox: f.vista.join(' '), class: `figura-cuerpo ${figura}`, 'aria-hidden': 'true' }, formaSilueta(figura));
  for (const [id, p] of Object.entries(f.piezas)) {
    p.partes.forEach((parte, k) => {
      const h = svg('path', { d: parte.d, class: `hueco-cuerpo${ayuda === 'color' ? ' con-color' : ''}`, 'stroke-width': grosor(f.vista).toFixed(2) });
      h.style.setProperty('--c', p.color);
      h.dataset.pieza = id;
      h.dataset.k = k;
      nodo.append(h);
      huecos.push({ id, k, nodo: h });
    });
  }
  return { nodo, huecos };
}

/** Una pieza suelta (una de sus formas) para arrastrar: un <svg> justo del tamaño de la forma. `skin` = URL de la imagen de la familia. */
export function crearPieza(figura, id, k = 0, { skin = null } = {}) {
  const f = FIGURAS[figura];
  const p = f.piezas[id];
  const b = p.partes[k];
  const m = 3;
  const nodo = svg('svg', { viewBox: `${b.x - m} ${b.y - m} ${b.w + 2 * m} ${b.h + 2 * m}`, class: 'pieza-cuerpo', 'aria-hidden': 'true' });
  nodo.dataset.ancho = b.w + 2 * m;
  nodo.dataset.alto = b.h + 2 * m;
  nodo.append(...rellenoPieza(f, p, b, skin));
  return nodo;
}

function rellenoPieza(f, p, b, skin) {
  const forma = svg('path', { d: b.d, class: 'forma-pieza', 'stroke-width': grosor(f.vista).toFixed(2) });
  if (!skin) {
    forma.setAttribute('fill', p.color);
    return [forma];
  }
  const id = `recorte-${++contador}`;
  const [x, y, w, h] = f.vista;
  forma.setAttribute('fill', 'none');
  return [
    svg('clipPath', { id }, svg('path', { d: b.d })),
    svg('g', { 'clip-path': `url(#${id})` }, svg('rect', { x: b.x, y: b.y, width: b.w, height: b.h, fill: p.color }),
      svg('image', { href: skin, x, y, width: w, height: h, preserveAspectRatio: 'none' })),
    forma,
  ];
}

/** Lo que se dibuja en la figura cuando una forma de la pieza ya está en su hueco (nodos para añadir al <svg> de la figura). */
export function parteLlena(figura, id, k, { skin = null } = {}) {
  const f = FIGURAS[figura];
  const p = f.piezas[id];
  return rellenoPieza(f, p, p.partes[k], skin);
}

/** Una figurita con una sola pieza de color (para preguntas y opciones: «¿dónde está el bíceps?»). */
export function crearMini(figura, id, { skin = null } = {}) {
  const f = FIGURAS[figura];
  const p = f.piezas[id];
  const nodo = svg('svg', { viewBox: f.vista.join(' '), class: `mini-cuerpo ${figura}`, 'aria-hidden': 'true' }, formaSilueta(figura));
  for (const [i, b] of p.partes.entries()) nodo.append(...rellenoPieza(f, p, b, skin),);
  for (const forma of nodo.querySelectorAll('.forma-pieza')) forma.classList.add('resalta');
  return nodo;
}

/** La figura entera con todas sus piezas puestas (una lección o una pantalla de fin). `resaltar`: id de la pieza que brilla. */
export function crearEntera(figura, { resaltar = null, skin = null, visibles = null } = {}) {
  const f = FIGURAS[figura];
  const nodo = svg('svg', { viewBox: f.vista.join(' '), class: `figura-cuerpo entera ${figura}`, 'aria-hidden': 'true' }, formaSilueta(figura));
  for (const [id, p] of Object.entries(f.piezas)) {
    if (visibles && !visibles.includes(id)) continue;
    const g = svg('g', { class: `pieza-puesta${resaltar === id ? ' resalta' : ''}`, 'data-pieza': id });
    for (const b of p.partes) g.append(...rellenoPieza(f, p, b, skin));
    nodo.append(g);
  }
  return nodo;
}

// --- Caritas: cejas, ojos y boca (cada trozo tiene varias formas; cada emoción usa una de cada) ---
export const TROZOS_CARA = {
  cejas: {
    suaves: ['M52 68Q68 60 86 68', 'M114 68Q132 60 148 68'],
    tristes: ['M52 74L86 60', 'M114 60L148 74'],
    enfadadas: ['M52 58L86 72', 'M114 72L148 58'],
    altas: ['M52 58Q68 44 86 58', 'M114 58Q132 44 148 58'],
  },
  ojos: {
    normales: ['M0 0'], // se dibujan como círculos (ver `ojos`)
    grandes: ['M0 0'],
    felices: ['M56 96Q70 76 84 96', 'M116 96Q130 76 144 96'],
    cerrados: ['M56 88Q70 100 84 88', 'M116 88Q130 100 144 88'],
  },
  boca: {
    sonrisa: ['M60 126Q100 174 140 126'],
    sonrisita: ['M76 138Q100 154 124 138'],
    triste: ['M66 152Q100 116 134 152'],
    recta: ['M72 142H128'],
    temblor: ['M64 144q9 -12 18 0t18 0t18 0t18 0'],
    o: ['M0 0'], // óvalo
  },
};
export const EMOCIONES_CARA = {
  contenta: { cejas: 'suaves', ojos: 'felices', boca: 'sonrisa' },
  triste: { cejas: 'tristes', ojos: 'normales', boca: 'triste' },
  enfadada: { cejas: 'enfadadas', ojos: 'normales', boca: 'recta' },
  asustada: { cejas: 'altas', ojos: 'grandes', boca: 'temblor' },
  sorprendida: { cejas: 'altas', ojos: 'grandes', boca: 'o' },
  tranquila: { cejas: 'suaves', ojos: 'cerrados', boca: 'sonrisita' },
};
export const SLOTS_CARA = ['cejas', 'ojos', 'boca'];

/** El dibujo de un trozo de la carita (un grupo SVG en el sistema 0-200 de la cara). */
export function trozoCara(slot, variante) {
  const g = svg('g', { class: `trozo-cara ${slot}` });
  if (slot === 'ojos' && (variante === 'normales' || variante === 'grandes')) {
    const r = variante === 'grandes' ? 15 : 9;
    for (const x of [70, 130]) {
      g.append(svg('circle', { cx: x, cy: 90, r, class: variante === 'grandes' ? 'ojo-blanco' : 'ojo-negro' }));
      if (variante === 'grandes') g.append(svg('circle', { cx: x, cy: 90, r: 6, class: 'ojo-negro' }));
    }
  } else if (slot === 'boca' && variante === 'o') {
    g.append(svg('ellipse', { cx: 100, cy: 144, rx: 14, ry: 19, class: 'boca-o' }));
  } else {
    for (const d of TROZOS_CARA[slot][variante]) g.append(svg('path', { d, class: 'trazo-cara' }));
  }
  return g;
}

/** La carita entera de una emoción, o con los trozos que se le pasen ({ cejas, ojos, boca }; los que falten quedan vacíos). */
export function crearCara(trozos) {
  const nodo = svg('svg', { viewBox: '0 0 200 200', class: 'cara-svg', 'aria-hidden': 'true' }, svg('circle', { cx: 100, cy: 100, r: 92, class: 'cabeza-cara' }));
  for (const s of SLOTS_CARA) if (trozos[s]) nodo.append(trozoCara(s, trozos[s]));
  return nodo;
}
export const caraDe = (emocion) => (EMOCIONES_CARA[emocion] ? crearCara(EMOCIONES_CARA[emocion]) : null);
