// Dibujos propios del cuerpo humano (músculos, huesos y órganos) y de las caritas de las emociones, todo en SVG.
//
// Cada figura tiene una silueta y sus piezas (`PIEZAS`): cada pieza son una o dos formas (las que van de dos en dos, como los
// bíceps, son dos formas con el mismo nombre). El juego «muñeco» las arrastra a sus huecos; el visual «pieza» enseña una
// figurita con esa pieza de color; las minilecciones las iluminan. Si la familia sube la imagen `cuerpo-<figura>` (Mis imágenes →
// Cuerpo humano), cada pieza se «recorta» de ella con la forma de aquí: las formas están medidas sobre los dibujos de la familia (1600×2200), así que la imagen
// debe tener esa misma pose y proporciones (se guarda a 640×880, sin recortar nada).
// Las caritas (`CARAS`) se montan con tres piezas: cejas, ojos y boca.
import { svg } from './dom.js';
import { urlYo, IDS_CARAS } from '../core/imagenes.js';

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

/**
 * Las figuras están medidas sobre los tres dibujos ilustrados (1600×2200 px; aquí 1 unidad = 10 px, así que el dibujo ocupa 160×220).
 * `silueta` es el contorno del dibujo (para cuando la familia no ha subido el suyo) y `vista` la parte que se enseña.
 * Cada pieza lleva su `color` y sus `partes` (una o dos formas; los pares, como los bíceps, van izquierda y derecha).
 */
export const FIGURAS = {
  musculos: {
    nombre: 'Músculos', vista: [34, 10, 92, 202], color: '#e57373',
    silueta: 'M88.8 14.8L90.8 15.2L94.2 19.8L97.2 19.2L100.2 21.2L96.8 21.8L99.8 23.2L103.2 27.2L107.2 39.2L105.2 39.2L105.2 44.8L103.8 48.2L105.2 49.2L106.2 51.8L104.8 56.8L102.2 59.2L99.2 59.8L97.2 63.8L93.2 67.8L88.2 70.2L88.2 72.2L92.2 75.2L102.8 79.2L104.8 80.8L107.2 84.8L111.8 105.2L114.2 110.2L115.8 115.8L116.2 124.8L117.2 130.2L119.2 135.2L119.2 139.8L118.2 141.8L113.2 145.8L112.2 145.8L111.2 143.2L112.8 140.8L112.2 138.2L111.2 137.2L110.2 139.8L109.2 140.8L107.8 140.8L107.8 133.2L108.8 131.8L108.8 129.2L103.8 119.2L102.2 113.8L102.2 110.2L99.8 104.8L98.8 104.8L97.8 113.2L100.8 129.2L101.8 141.8L100.8 153.8L98.8 160.8L99.8 177.2L97.2 187.2L97.2 193.8L104.8 201.8L104.8 202.8L103.2 204.2L99.2 205.8L96.8 205.8L94.8 206.8L93.2 206.2L89.8 203.2L89.8 202.2L86.2 198.8L87.2 189.8L86.2 183.2L84.2 178.2L85.2 167.8L83.2 161.8L83.2 156.8L81.2 147.2L81.2 142.8L80.8 140.8L79.2 140.8L78.2 149.8L76.8 156.2L76.8 161.8L74.8 167.8L75.8 178.2L73.2 186.2L73.8 198.8L70.8 201.8L70.2 203.2L66.8 206.2L58.8 205.2L56.8 204.2L55.2 202.8L55.2 201.8L62.8 193.8L62.8 187.2L60.2 177.2L61.2 160.8L59.2 153.8L58.2 143.2L59.2 129.2L62.2 113.8L61.2 104.2L60.2 104.2L57.8 110.8L57.8 113.8L56.2 119.2L51.2 129.2L52.8 140.2L50.8 140.8L48.8 137.2L47.8 138.2L47.2 140.8L48.8 143.2L48.2 145.2L46.8 145.8L41.8 141.8L40.8 139.8L40.8 135.2L43.8 125.2L44.8 113.8L48.2 105.2L52.8 84.8L57.2 79.2L66.8 75.8L71.8 72.2L71.8 70.2L66.8 67.8L62.8 63.8L61.2 60.2L57.8 59.2L54.2 54.8L53.8 51.8L54.8 49.2L56.2 48.2L54.8 44.8L54.8 38.8L52.2 38.8L53.8 36.8L56.2 28.8L60.8 23.8L58.2 21.2L62.8 20.8L70.8 16.8L76.8 15.2L84.8 15.8L89.8 18.2L90.2 16.8Z',
    piezas: {
      hombros: { color: '#ef9a9a', partes: [ovalo(59, 86, 7, 8), ovalo(101, 86, 7, 8)] },
      pectoral: { color: '#e57373', partes: [ovalo(70, 91, 9.5, 9), ovalo(90, 91, 9.5, 9)] },
      abdominales: { color: '#ff8a65', partes: [caja(70, 100, 20, 36, 6)] },
      biceps: { color: '#d84343', partes: [capsula(57, 96, 53, 107, 5), capsula(103, 96, 107, 107, 5)] },
      antebrazo: { color: '#ffb74d', partes: [capsula(51, 111, 46, 127, 4.5), capsula(109, 111, 114, 127, 4.5)] },
      muslo: { color: '#f06292', partes: [capsula(69, 132, 68, 156, 8), capsula(91, 132, 92, 156, 8)] },
      gemelo: { color: '#ba68c8', partes: [capsula(68, 173, 67, 187, 6.5), capsula(92, 173, 93, 187, 6.5)] },
    },
  },
  huesos: {
    nombre: 'Huesos', vista: [34, 10, 92, 202], color: '#d7c9a6',
    silueta: 'M88.8 14.8L90.8 15.2L92.8 17.2L93.8 19.8L98.2 19.8L100.2 21.2L96.8 21.8L100.2 23.8L103.2 27.2L107.2 39.2L105.2 39.2L105.2 44.8L103.8 48.2L105.2 49.2L106.2 51.8L104.8 56.8L102.2 59.2L99.2 59.8L97.2 63.8L93.2 67.8L88.8 69.8L88.2 72.8L92.8 75.8L100.8 78.2L103.2 79.8L105.8 82.2L107.8 86.2L108.8 93.8L110.2 97.2L111.8 105.2L113.8 109.2L115.8 116.2L116.2 125.2L119.2 135.2L119.2 139.8L118.2 141.8L113.2 145.8L111.8 145.2L111.2 143.2L112.8 140.2L111.2 137.2L109.2 140.8L107.2 140.2L108.8 129.2L103.2 118.2L102.2 110.8L99.8 104.2L98.8 104.2L97.8 113.2L101.2 133.8L101.2 149.8L98.8 160.8L99.8 177.2L97.2 187.2L97.2 193.8L104.8 201.8L104.8 202.8L102.8 204.8L94.8 206.8L91.2 204.8L89.2 201.8L86.8 199.8L86.8 185.8L84.2 177.8L85.2 167.8L83.2 161.8L83.2 156.8L81.2 145.2L78.8 145.2L77.2 154.2L76.8 161.8L74.8 167.8L75.8 177.8L73.2 185.8L73.8 198.8L70.8 201.8L70.2 203.2L66.8 206.2L63.2 206.2L57.2 204.8L55.2 203.2L55.2 201.8L62.8 193.2L62.8 187.2L60.2 177.8L61.2 160.8L59.2 153.8L58.2 143.8L59.2 129.2L62.2 113.2L61.2 104.2L60.2 104.2L57.8 110.8L57.8 114.2L56.2 119.2L51.2 129.2L52.8 140.2L50.8 140.8L48.8 137.2L47.2 140.2L48.2 142.2L48.2 145.2L46.8 145.8L41.8 141.8L40.8 139.8L40.8 135.2L43.8 125.2L44.8 113.8L48.2 105.2L49.8 97.2L51.2 93.8L52.2 86.2L54.2 82.2L56.8 79.8L59.2 78.2L67.2 75.8L70.2 74.2L71.8 72.2L71.8 70.2L68.2 68.8L64.2 65.8L61.2 60.2L56.8 58.8L54.2 54.8L53.8 51.8L55.8 48.2L54.8 45.2L54.8 38.8L52.2 38.8L53.2 37.8L56.2 28.8L60.8 23.8L58.8 22.8L58.2 21.2L61.2 21.2L70.8 16.8L77.2 15.2L84.2 15.8L89.8 18.2L90.2 16.8Z',
    piezas: {
      craneo: { color: '#e0d6bd', partes: [ovalo(80, 57, 19, 14)] },
      columna: { color: '#c9b98f', partes: [capsula(80, 76, 80, 120, 4)] },
      costillas: { color: '#ece3cc', partes: [ovalo(71, 97, 7.5, 15), ovalo(89, 97, 7.5, 15)] },
      pelvis: { color: '#bfae82', partes: [caja(63, 119, 34, 23, 8)] },
      humero: { color: '#d9b08c', partes: [capsula(58, 88, 54, 106, 4), capsula(102, 88, 106, 106, 4)] },
      femur: { color: '#c5cae9', partes: [capsula(68, 141, 67, 163, 5), capsula(92, 141, 93, 163, 5)] },
      tibia: { color: '#a5d6a7', partes: [capsula(68, 174, 67, 192, 4.5), capsula(92, 174, 93, 192, 4.5)] },
    },
  },
  organos: {
    nombre: 'Órganos', vista: [20, 12, 120, 202], color: '#f48fb1',
    silueta: 'M91.2 14.8L92.8 14.8L95.2 16.2L98.2 21.8L101.8 20.8L106.2 22.8L101.8 23.8L106.8 26.8L110.8 31.8L112.8 36.8L113.8 42.8L115.8 47.2L113.2 47.2L113.2 53.2L111.2 58.8L113.2 60.8L114.2 63.2L114.2 65.8L112.8 69.8L108.8 73.8L105.2 74.2L101.8 80.2L98.2 83.8L90.8 87.8L90.2 89.8L93.2 93.8L110.2 100.2L113.2 102.8L116.8 108.2L123.8 137.8L128.8 150.8L131.2 171.2L134.2 179.2L134.2 185.8L132.8 188.8L128.8 192.8L125.8 194.2L124.2 193.2L123.8 191.2L125.2 187.8L124.2 182.8L122.8 182.8L122.2 185.8L120.8 187.2L118.8 187.2L118.8 176.8L120.2 173.8L120.2 171.8L119.2 168.2L112.8 155.2L111.2 150.2L110.8 144.8L107.2 135.8L106.2 137.8L105.8 142.2L105.8 150.8L110.2 182.2L110.2 197.2L108.8 208.8L108.2 209.2L107.8 205.2L107.2 207.8L105.8 209.8L101.8 209.8L100.2 208.2L99.2 208.2L86.8 211.8L84.2 210.2L83.8 210.8L81.8 198.2L78.8 197.8L76.8 209.2L76.8 210.2L76.2 210.8L75.8 209.8L74.8 211.2L67.2 210.8L60.2 207.2L53.8 208.8L52.2 205.8L51.8 209.2L51.2 208.8L49.8 197.2L49.8 181.8L54.2 151.2L54.2 142.2L53.8 137.8L52.8 135.8L49.2 144.8L48.8 150.2L47.2 155.2L40.8 168.2L39.8 171.8L39.8 173.8L41.2 176.8L41.8 186.8L39.2 187.2L37.8 185.8L37.2 182.8L36.2 182.2L34.8 185.2L34.8 187.8L36.2 191.2L35.8 193.2L33.8 194.2L32.2 192.8L30.2 192.2L27.2 188.8L25.8 186.2L25.2 182.2L25.8 178.8L28.8 171.2L31.2 150.8L36.2 137.8L43.2 108.2L46.8 102.8L49.8 100.2L66.8 93.8L69.8 89.8L69.2 87.8L63.8 85.2L59.2 81.8L54.8 74.2L50.2 73.2L46.8 69.2L45.8 66.2L45.8 62.8L48.2 58.2L46.8 54.2L46.8 46.2L43.8 46.2L45.8 42.8L47.2 36.8L49.2 32.8L51.8 29.2L55.2 26.2L53.2 25.8L51.2 23.2L56.8 22.8L66.8 17.8L77.8 15.2L86.2 16.2L93.2 19.8L93.2 17.2Z',
    piezas: {
      cerebro: { color: '#f8bbd0', partes: [ovalo(80, 36, 26, 14)] },
      pulmones: { color: '#90caf9', partes: [ovalo(66, 118, 9.5, 18), ovalo(94, 118, 9.5, 18)] },
      corazon: { color: '#ef5350', partes: [ovalo(84, 120, 8.5, 11.5)] },
      higado: { color: '#a1887f', partes: [ovalo(70, 144, 12, 9)] },
      estomago: { color: '#ffb74d', partes: [ovalo(91, 147, 9, 9)] },
      intestinos: { color: '#f48fb1', partes: [caja(58, 152, 45, 34, 14)] },
    },
  },
};
export const IDS_FIGURAS = Object.keys(FIGURAS);

/** Todas las piezas con su figura: [{ id, figura, color, partes }] (los ids no se repiten entre figuras). */
export const TODAS_LAS_PIEZAS = IDS_FIGURAS.flatMap((figura) => Object.entries(FIGURAS[figura].piezas).map(([id, p]) => ({ id, figura, ...p })));
export const figuraDe = (idPieza) => TODAS_LAS_PIEZAS.find((p) => p.id === idPieza)?.figura || null;

let contador = 0;
const grosor = (v) => v[2] / 80; // el trazo crece con el tamaño de la vista

const formaSilueta = (figura) => [svg('path', { d: FIGURAS[figura].silueta, class: 'silueta-cuerpo' })];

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
  forma.setAttribute('fill', 'none');
  return [
    svg('clipPath', { id }, svg('path', { d: b.d })),
    svg('g', { 'clip-path': `url(#${id})` }, svg('rect', { x: b.x, y: b.y, width: b.w, height: b.h, fill: p.color }),
      svg('image', { href: skin, x: 0, y: 0, width: 160, height: 220, preserveAspectRatio: 'none' })),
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

// Con los dibujos de la familia (`cara-base` y `cara-<emoción>`, ver `IDS_CARAS`), cada trozo es un recorte de la cara de esa emoción
// (sus formas están medidas sobre esos dibujos, cara de 0 a 200) y se pueden mezclar: la variante de un trozo es el id de una emoción.
export { IDS_CARAS };
const ZONAS_CARA = {
  cejas: { rects: [[50, 87, 100, 25]] },
  ojos: { elipses: [[69, 120, 22, 17], [131, 120, 22, 17]], rects: [[138, 128, 14, 22]] },
  boca: { elipses: [[100, 162, 32, 20]] },
};
/** ¿Están subidos todos los dibujos de las caritas? Entonces se usan en lugar de mis trazos. */
export const carasConImagen = () => IDS_CARAS.every((id) => urlYo(`cara-${id}`));
/** Las variantes entre las que se elige en un trozo (con imágenes: las emociones; sin ellas: mis trazos). */
export const variantesCara = (slot) => (carasConImagen() ? Object.keys(EMOCIONES_CARA) : Object.keys(TROZOS_CARA[slot]));
/** Los trozos de una emoción: { cejas, ojos, boca }. */
export const trozosDe = (emocion) => (carasConImagen() ? { cejas: emocion, ojos: emocion, boca: emocion } : EMOCIONES_CARA[emocion]);

let contadorCara = 0;
function trozoConImagen(slot, emocion) {
  const z = ZONAS_CARA[slot];
  const id = `cara-recorte-${++contadorCara}`;
  const formas = [
    ...(z.rects || []).map(([x, y, w, h]) => svg('rect', { x, y, width: w, height: h, rx: 6 })),
    ...(z.elipses || []).map(([cx, cy, rx, ry]) => svg('ellipse', { cx, cy, rx, ry })),
  ];
  return svg('g', { class: `trozo-cara ${slot}` }, svg('clipPath', { id }, ...formas),
    svg('image', { href: urlYo(`cara-${emocion}`), x: 0, y: 0, width: 200, height: 200, 'clip-path': `url(#${id})` }));
}

/** El dibujo de un trozo de la carita (un grupo SVG en el sistema 0-200 de la cara). */
export function trozoCara(slot, variante) {
  if (carasConImagen()) return trozoConImagen(slot, variante);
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
  const cabeza = carasConImagen()
    ? svg('image', { href: urlYo('cara-base'), x: 0, y: 0, width: 200, height: 200 })
    : svg('circle', { cx: 100, cy: 100, r: 92, class: 'cabeza-cara' });
  const nodo = svg('svg', { viewBox: '0 0 200 200', class: 'cara-svg', 'aria-hidden': 'true' }, cabeza);
  for (const s of SLOTS_CARA) if (trozos[s]) nodo.append(trozoCara(s, trozos[s]));
  return nodo;
}
export const caraDe = (emocion) => (EMOCIONES_CARA[emocion] ? crearCara(trozosDe(emocion)) : null);
