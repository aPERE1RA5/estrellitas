// Dibujo de los tableros de «Jugamos en familia», como los de toda la vida: escaleras y toboganes, la oca y el parchís.
// Cada función devuelve { ancho, alto, dibujo (SVG quieto), centro } con las medidas del dibujo; las fichas se mueven encima, en HTML.
// Los dibujos `oca-…`, `escaleras-…` y `parchis-…` de la familia (Mis imágenes) sustituyen a los de la app si están subidos.
import { svg } from '../dom.js';
import { svgEmoji } from '../ilustraciones.js';
import { urlIcono, urlPremio } from '../../core/imagenes.js';
import { posCasilla } from '../../core/mesa.js';
import { espiralOca, esquinasParchis, centroParchis, rectPasillo, CASAS_PARCHIS, LADO_PARCHIS } from '../../core/tableros.js';
import { esSeguro } from '../../core/parchis.js';
import { COLORES_JUGADOR } from './comun.js';

const TINTA = '#5d4a66';
const lienzo = (x, y, ancho, alto, ...hijos) => svg('svg', { viewBox: `${x} ${y} ${ancho} ${alto}`, 'aria-hidden': 'true' }, ...hijos);
const puntos = (lista) => lista.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
/** El dibujo de la familia con ese id o, si no está, el emoji de siempre (o nada). */
function dibujo(id, emoji, x, y, tam) {
  const url = id && urlIcono(id);
  if (url) return svg('image', { href: url, x: x - tam / 2, y: y - tam / 2, width: tam, height: tam });
  return emoji ? svgEmoji(emoji, x, y, tam).nodo : null;
}
const numero = (n, x, y, r) => [svg('circle', { cx: x, cy: y, r, fill: '#fff', stroke: TINTA, 'stroke-width': r / 9 }), svg('text', { x, y: y + r * 0.06, 'font-size': r * (n > 9 ? 1.1 : 1.3), fill: TINTA }, String(n))];
/** Una casilla (grupo) con lo que buscan el juego y la prueba: su número, su tipo y su suelo, que es lo que se toca. */
function casilla(n, tipo, ...hijos) {
  const g = svg('g', { class: `casilla-escaleras${tipo ? ` especial tipo-${tipo}` : ''}` }, ...hijos);
  g.dataset.casilla = n;
  return g;
}

// ------------------------------------------------------------------------------------------------ Escaleras y toboganes

const COLORES_TOBOGAN = [['#e8505b', '#4aa8e8', '#a9dcff'], ['#7e57c2', '#ffca3a', '#fff0b3'], ['#e0772f', '#58bd6b', '#b6ebbe']]; // borde, fondo y brillo
const COLORES_ESCALERA = [['#f06ba8', '#b63f78'], ['#ffb03b', '#b8741a'], ['#8f7bea', '#5b48b5']];
const PERSONAJES = { 17: 'escaleras-sube-1', 27: 'escaleras-sube-2', 35: 'escaleras-baja-1', 46: 'escaleras-baja-2' };

export function tableroEscaleras(tablero, tipos) {
  const { casillas, cols, especiales } = tablero;
  const filas = casillas / cols;
  const C = 100;
  const [x0, y0, ancho, alto] = [-168, -34, cols * C + 202, filas * C + 68]; // a la izquierda, la salida abajo y el castillo arriba
  const punto = (n) => {
    if (n <= 0) return [-90, filas * C - 62];
    const { fila, col } = posCasilla(n, cols);
    return [(col + 0.5) * C, (filas - 1 - fila + 0.5) * C];
  };
  // La baldosa del marco cabe un número justo de veces (alto / 20 y ancho / 30), para que ningún lado salga cortado.
  const trama = svg('pattern', { id: 'trama-marco', width: 44, height: 44, patternUnits: 'userSpaceOnUse', patternTransform: `translate(${x0} ${y0}) scale(${alto / 20 / 44})` },
    svg('rect', { width: 44, height: 44, fill: '#ffa64d' }), svg('path', { d: 'M22 6 L38 22 L22 38 L6 22Z', fill: '#ffc27d' }), svg('circle', { cx: 22, cy: 22, r: 5, fill: '#fff3d6' }),
    ...[[0, 0], [44, 0], [0, 44], [44, 44]].map(([cx, cy]) => svg('circle', { cx, cy, r: 5, fill: '#f07f3c' })));
  const [px, py] = punto(casillas);
  const nodo = lienzo(x0, y0, ancho, alto, svg('defs', {}, trama),
    svg('rect', { x: x0 + 2, y: y0 + 2, width: ancho - 4, height: alto - 4, rx: 40, fill: 'url(#trama-marco)', stroke: '#d9702b', 'stroke-width': 4 }),
    svg('rect', { x: x0 + 24, y: y0 + 24, width: 134, height: alto - 48, rx: 26, fill: '#fdf1d3' }),
    svg('rect', { x: -7, y: -7, width: cols * C + 14, height: filas * C + 14, rx: 16, fill: '#fff' }));

  const numeros = svg('g', { 'pointer-events': 'none' });
  for (let n = 1; n <= casillas; n++) {
    const { fila, col } = posCasilla(n, cols);
    const [x, y] = punto(n);
    const tipo = n === casillas ? 'meta' : especiales[n]?.tipo;
    const conDibujo = tipo && !['meta', 'escalera', 'tobogan'].includes(tipo);
    nodo.append(casilla(n, tipo,
      svg('rect', { class: 'suelo', x: x - 49, y: y - 49, width: 98, height: 98, rx: 10, fill: tipo === 'meta' ? '#ffe27a' : (fila + col) % 2 ? '#bfe6f7' : '#fff4d2' }),
      conDibujo ? dibujo(`escaleras-${tipo}`, tipos[tipo].icono, x + 6, y + 8, 66) : null,
      tipo === 'meta' ? dibujo(null, '👑', x + 14, y - 8, 50) : null));
    // Los números van encima de todo, con un borde claro: se leen aunque pase por debajo una escalera.
    numeros.append(svg('text', { x: x - 30, y: y - 31, 'font-size': 27, fill: '#3f5a7a', stroke: '#fff', 'stroke-width': 7, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }, String(n)));
  }
  // El castillo de la meta asoma del tablero y la salida está junto a la casilla 1.
  nodo.append(...[svg('path', { d: `M-28 ${py + 20} Q0 ${py + 20} ${px - 34} ${py + 20}`, stroke: '#e9a93b', 'stroke-width': 12, 'stroke-dasharray': '4 18', 'stroke-linecap': 'round', fill: 'none' }),
    dibujo('escaleras-castillo', tipos.castillo, -76, 76, 128), dibujo('escaleras-salida', '🌳', -76, filas * C - 172, 120), dibujo(null, '🎈', -98, 250, 62), dibujo(null, '🎈', -56, 318, 62),
    svg('ellipse', { cx: -76, cy: filas * C - 42, rx: 56, ry: 30, fill: '#a5d98a', stroke: '#6fb554', 'stroke-width': 4 }),
    svg('path', { d: `M-14 ${filas * C - 50} h18 m-9 -9 l10 9 l-10 9`, stroke: '#f07f3c', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' })].filter(Boolean));

  const caminos = {};
  const saltos = Object.entries(especiales).filter(([, e]) => e.tipo === 'escalera' || e.tipo === 'tobogan');
  // Primero las escaleras y encima los toboganes, para que se siga bien cada uno.
  saltos.filter(([, e]) => e.tipo === 'escalera').forEach(([de, e], i) => {
    const [[ax, ay], [bx, by]] = [punto(Number(de)), punto(e.a)];
    const largo = Math.hypot(bx - ax, by - ay);
    const [ux, uy] = [(bx - ax) / largo, (by - ay) / largo];
    const [nx, ny] = [-uy * 17, ux * 17];
    const [x1, y1, x2, y2] = [ax + ux * 6, ay + uy * 6, bx + ux * 16, by + uy * 16];
    const [claro, oscuro] = COLORES_ESCALERA[i % COLORES_ESCALERA.length];
    const g = svg('g', { class: 'escalera', 'stroke-linecap': 'round', 'pointer-events': 'none' });
    const trazos = [];
    const pasos = Math.max(3, Math.round(largo / 34));
    for (let k = 1; k < pasos; k++) { const t = k / pasos; const [x, y] = [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]; trazos.push([x + nx, y + ny, x - nx, y - ny, 7]); }
    for (const s of [1, -1]) trazos.push([x1 + nx * s, y1 + ny * s, x2 + nx * s, y2 + ny * s, 9]);
    for (const [color, mas] of [[oscuro, 4], [claro, 0]]) for (const [a, b, c, d, grueso] of trazos) g.append(svg('line', { x1: a, y1: b, x2: c, y2: d, stroke: color, 'stroke-width': grueso + mas }));
    nodo.append(g);
  });
  saltos.filter(([, e]) => e.tipo === 'tobogan').forEach(([de, e], i) => {
    const [[ax, ay], [bx, by]] = [punto(Number(de)), punto(e.a)];
    const [dx, dy] = [bx - ax, by - ay];
    const largo = Math.hypot(dx, dy);
    const onda = Math.min(46, largo * 0.17) * (i % 2 ? 1 : -1);
    const [nx, ny] = [(-dy / largo) * onda, (dx / largo) * onda];
    const [mx, my] = [ax + dx / 2, ay + dy / 2];
    // Dos curvas en S: primero hacia un lado y luego hacia el otro.
    const d = `M${ax} ${ay} Q${ax + dx * 0.25 + nx * 2} ${ay + dy * 0.25 + ny * 2} ${mx} ${my} T${bx} ${by}`;
    const [borde, fondo, brillo] = COLORES_TOBOGAN[i % COLORES_TOBOGAN.length];
    const g = svg('g', { class: 'tobogan', fill: 'none', 'stroke-linecap': 'round', 'pointer-events': 'none' },
      svg('path', { d, stroke: '#3d355733', 'stroke-width': 44, transform: 'translate(4 7)' }), svg('path', { d, stroke: borde, 'stroke-width': 42 }),
      svg('path', { d, stroke: fondo, 'stroke-width': 27 }), svg('path', { d, stroke: brillo, 'stroke-width': 6, 'stroke-dasharray': '46 22' }),
      svg('circle', { cx: ax, cy: ay, r: 25, fill: fondo, stroke: borde, 'stroke-width': 8 }));
    caminos[de] = g.querySelector('path');
    nodo.append(g);
  });
  // Personajes que suben y bajan (solo si la familia los ha subido).
  for (const [de, id] of Object.entries(PERSONAJES)) {
    const [[ax, ay], [bx, by]] = [punto(Number(de)), punto(especiales[de].a)];
    const n = dibujo(id, null, (ax + bx) / 2, (ay + by) / 2 - 14, 84);
    if (n) { n.setAttribute('pointer-events', 'none'); nodo.append(n); }
  }
  nodo.append(numeros);
  const a100 = ([x, y]) => [((x - x0) * 100) / ancho, ((y - y0) * 100) / alto];
  return {
    ancho, alto, dibujo: nodo, centro: (n) => a100(n <= 0 ? [-76, filas * C - 58] : punto(n)),
    /** Puntos (en %) por los que resbala la ficha en el tobogán que empieza en esa casilla, o null. */
    camino(de) {
      const p = caminos[de];
      if (!p?.getTotalLength) return null;
      const total = p.getTotalLength();
      return Array.from({ length: 17 }, (_, k) => { const q = p.getPointAtLength((total * k) / 16); return a100([q.x, q.y]); });
    },
  };
}

// ------------------------------------------------------------------------------------------------ La oca

const COLORES_OCA = ['#ff9f9a', '#ffd166', '#9ad9a0', '#8fd0f5', '#c9aef0', '#ffb978'];
/** El dibujo de cada casilla sin truco, en orden: cosas alegres y conocidas (se ven con los dibujos de la familia). */
const DIBUJOS_OCA = '🦋 🎂 🌹 🚲 🏠 🎨 🎈 🧸 🚂 🍎 🐸 ☂️ 🌈 🍓 🐢 🎁 🦁 🌙 🍕 🐘 🚗 🌷 🐼 🎵 🍦 🐶 ⭐ 🐬 🍌 👑 🐱 ✈️ 🍄 🐙 🐧 🚀 🧁 🐝 🐠 🍉 🐰 🐿️ 🐞'.split(' ');

/** Contorno con las cuatro esquinas redondeadas; la de abajo a la izquierda (la salida), casi recta. */
const contorno = (x, y, x2, y2, r, r2) => `M${x + r} ${y} H${x2 - r} A${r} ${r} 0 0 1 ${x2} ${y + r} V${y2 - r} A${r} ${r} 0 0 1 ${x2 - r} ${y2} H${x + r2} A${r2} ${r2} 0 0 1 ${x} ${y2 - r2} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

export function tableroOca(tablero, tipos, vertical) {
  const { casillas, especiales } = tablero;
  const medidas = vertical ? { ancho: 800, alto: 1040, w: 100 } : { ancho: 1200, alto: 690, w: 99 };
  const { ancho, alto, w } = medidas;
  const M = 16; // el borde de madera
  const e = espiralOca({ ...medidas, n: casillas - 1 });
  const { dentro } = e;
  // El jardín ocupa todo lo de dentro, también el trozo que queda libre detrás de la última casilla.
  const [jx, jy, jd, jm, jb, jf] = [dentro.x + 5, dentro.y + 5, dentro.x + dentro.ancho - 5, dentro.y + dentro.alto - 5, dentro.y + dentro.alto + w - 5, e.fin + 7];
  const c = 0.4 * w;
  const jardin = `M${jx + c} ${jy} H${jd - c} Q${jd} ${jy} ${jd} ${jy + c} V${jb - 0.8 * w} Q${jd} ${jb} ${jd - 0.8 * w} ${jb} H${jf + 14} Q${jf} ${jb} ${jf} ${jb - 14} V${jm} H${jx + c} Q${jx} ${jm} ${jx} ${jm - c} V${jy + c} Q${jx} ${jy} ${jx + c} ${jy}Z`;
  const nodo = lienzo(-M, -M, ancho + 2 * M, alto + 2 * M,
    svg('defs', {}, svg('clipPath', { id: 'recorte-estanque' }, svg('path', { d: jardin }))),
    svg('path', { d: contorno(-M + 2, -M + 2, ancho + M - 2, alto + M - 2, 1.9 * w + 14, 40), fill: '#e2a45c', stroke: '#b97f45', 'stroke-width': 4 }),
    svg('path', { d: contorno(0, 0, ancho, alto, 1.9 * w, 26), fill: '#a5d98a' }));
  let k = 0;
  for (let n = 1; n < casillas; n++) {
    const { centro: [x, y], borde, esquina } = e.casillas[n - 1];
    const tipo = especiales[n]?.tipo;
    const emoji = tipo ? tipos[tipo].icono : DIBUJOS_OCA[k++ % DIBUJOS_OCA.length];
    nodo.append(casilla(n, tipo,
      svg('polygon', { class: 'suelo', points: puntos(borde), fill: tipo === 'oca' ? '#fff7cf' : COLORES_OCA[n % COLORES_OCA.length], stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' }),
      dibujo(tipo && `oca-${tipo}`, emoji, x, y, w * (tipo ? 0.72 : 0.62)),
      ...numero(n, ...esquina, w * 0.145)));
  }
  const [sx, sy] = [0.72 * w, alto - w / 2];
  nodo.append(dibujo('oca-salida', null, sx, sy, w * 0.95) || svg('path', { d: `M${sx - 0.36 * w} ${sy} h${0.6 * w} m${-0.22 * w} ${-0.22 * w} l${0.24 * w} ${0.22 * w} l${-0.24 * w} ${0.22 * w}`, stroke: '#fff', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }));

  // El jardín de la oca: la meta, en el centro.
  const { x, y, ancho: a } = dentro;
  const h = dentro.alto + w;
  const [cx, cy] = [x + a / 2, y + h / 2];
  const url = urlPremio('oca-jardin');
  const tam = Math.min(h * 0.52, a * 0.42);
  const escena = url ? [svg('image', { href: url, x, y, width: a, height: h, preserveAspectRatio: 'xMidYMid slice' })] : [
    svg('rect', { x, y, width: a, height: h, fill: '#c9ecfb' }),
    svg('ellipse', { cx: x + a * 0.2, cy: y + h * 0.52, rx: a * 0.42, ry: h * 0.26, fill: '#a9dc90' }), svg('ellipse', { cx: x + a * 0.82, cy: y + h * 0.5, rx: a * 0.4, ry: h * 0.22, fill: '#b9e4a0' }),
    svg('rect', { x, y: y + h * 0.48, width: a, height: h * 0.6, fill: '#9ad37f' }),
    svg('ellipse', { cx: x + a * 0.72, cy: y + h * 0.74, rx: a * 0.24, ry: h * 0.17, fill: '#6fc3ec', stroke: '#fff', 'stroke-width': 5 }),
    svg('path', { d: `M${x + a * 0.6} ${y + h * 0.82} q12 -9 24 0 t24 0 M${x + a * 0.78} ${y + h * 0.7} q12 -9 24 0 t24 0`, stroke: '#fff', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }),
    dibujo(null, '🌳', x + a * 0.1, y + h * 0.36, tam * 0.85), dibujo(null, '🌳', x + a * 0.91, y + h * 0.36, tam * 0.75),
    dibujo(null, '🦆', x + a * 0.7, y + h * 0.66, tam * 0.4), dibujo(null, '🌷', x + a * 0.08, y + h * 0.62, tam * 0.36), dibujo(null, '🌷', x + a * 0.55, y + h * 0.6, tam * 0.3),
    dibujo('oca-oca', '🪿', x + a * 0.34, y + h * 0.4, tam)];
  nodo.append(casilla(casillas, 'meta',
    svg('g', { 'clip-path': 'url(#recorte-estanque)' }, ...escena),
    svg('path', { class: 'suelo', d: jardin, fill: 'transparent', stroke: '#fff', 'stroke-width': 7 }),
    ...numero(casillas, x + a - w * 0.42, y + w * 0.4, w * 0.24)));

  const a100 = ([px, py]) => [((px + M) * 100) / (ancho + 2 * M), ((py + M) * 100) / (alto + 2 * M)];
  return { ancho: ancho + 2 * M, alto: alto + 2 * M, dibujo: nodo, centro: (n) => a100(n <= 0 ? [sx, sy - w * 0.2] : n >= casillas ? [cx, cy] : e.casillas[n - 1].centro) };
}

// ------------------------------------------------------------------------------------------------ Parchís

const claro = (color) => `color-mix(in srgb, ${color} 42%, #fff)`;
const estrella = (x, y, r) => svg('polygon', { fill: '#ffd54f', stroke: '#c98a14', 'stroke-width': 2.5, 'stroke-linejoin': 'round',
  points: puntos(Array.from({ length: 10 }, (_, i) => { const [a, s] = [(i * Math.PI) / 5 - Math.PI / 2, i % 2 ? r * 0.47 : r]; return [x + Math.cos(a) * s, y + Math.sin(a) * s]; })) });
/** Medallón de cada color de jugador: 1 azul (mar), 2 verde (bosque), 3 rosa (jardín), 4 naranja (playa). */
const CASA_DE_COLOR = [3, 1, 2, 4];
const SALIDAS = { 39: 0, 22: 1, 5: 2, 56: 3 };

/** `colores`: el color de cada lado del tablero (0 arriba, 1 derecha, 2 abajo, 3 izquierda). */
export function tableroParchis(colores) {
  const L = LADO_PARCHIS;
  const M = 18;
  const nodo = lienzo(-M, -M, L + 2 * M, L + 2 * M,
    svg('rect', { x: -M + 2, y: -M + 2, width: L + 2 * M - 4, height: L + 2 * M - 4, rx: 44, fill: '#e2a45c', stroke: '#b97f45', 'stroke-width': 4 }),
    svg('rect', { x: 0, y: 0, width: L, height: L, rx: 28, fill: '#fffaf0' }));
  colores.forEach((color, lado) => {
    const [x, y] = CASAS_PARCHIS[lado];
    const url = urlPremio(`parchis-casa-${CASA_DE_COLOR[COLORES_JUGADOR.indexOf(color)]}`); // el medallón va con el color, no con el sitio
    nodo.append(svg('rect', { x: x - 142, y: y - 142, width: 284, height: 284, rx: 26, fill: claro(color) }),
      svg('circle', { cx: x, cy: y, r: 128, fill: color, stroke: '#fff', 'stroke-width': 6 }), svg('circle', { cx: x, cy: y, r: url ? 119 : 100, fill: '#fffdf7' }));
    if (url) nodo.append(svg('image', { href: url, x: x - 119, y: y - 119, width: 238, height: 238, style: 'clip-path: circle(50%)', preserveAspectRatio: 'xMidYMid slice' }));
    else for (const [dx, dy] of [[-42, -42], [42, -42], [-42, 42], [42, 42]]) nodo.append(svg('circle', { cx: x + dx, cy: y + dy, r: 35, fill: claro(color) }));
  });
  for (let n = 1; n <= 68; n++) {
    const p = esquinasParchis(n);
    const lado = SALIDAS[n];
    const g = svg('g', { class: `casilla-parchis${esSeguro(n) ? ' segura' : ''}` }, svg('polygon', { points: puntos(p), fill: lado != null ? colores[lado] : '#fff', stroke: '#8d7f9c', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    g.dataset.casilla = n;
    // El número, junto al borde de fuera de la cruz (en los rincones, donde la casilla es más ancha); la estrella, al lado.
    const [cx, cy] = centroParchis(n);
    const tumbada = Math.floor(((n + 8) % 68) / 17) % 2 === 0;
    const rincon = [0, 16].includes((n + 8) % 17);
    const signo = [68, 17, 34, 51].includes(n) ? -1 : ((tumbada ? cx : cy) < L / 2 ? -1 : 1) * (rincon ? -1 : 1);
    const d = signo * (rincon ? 14 : 32);
    if (esSeguro(n)) g.append(estrella(...(tumbada ? [cx - signo * 10, cy] : [cx, cy - signo * 10]), 18));
    g.append(svg('text', { x: cx + (tumbada ? d : 0), y: cy + (tumbada ? 0 : d), 'font-size': 21, fill: lado != null ? '#fff' : TINTA }, String(n)));
    nodo.append(g);
  }
  colores.forEach((color, lado) => {
    for (let k = 1; k <= 7; k++) {
      const { x, y, ancho, alto } = rectPasillo(lado, k);
      nodo.append(svg('rect', { class: 'pasillo-parchis', x, y, width: ancho, height: alto, fill: color, stroke: '#fff', 'stroke-width': 3 }));
    }
    const t = [[[345, 345], [555, 345]], [[555, 345], [555, 555]], [[555, 555], [345, 555]], [[345, 555], [345, 345]]][lado];
    nodo.append(svg('polygon', { class: 'meta-parchis', points: puntos([...t, [450, 450]]), fill: color, stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' }));
  });
  nodo.append(svg('circle', { cx: 450, cy: 450, r: 30, fill: '#fff' }), dibujo('parchis-centro', '👑', 450, 450, 46));
  return { ancho: L + 2 * M, alto: L + 2 * M, dibujo: nodo, a100: ([x, y]) => [((x + M) * 100) / (L + 2 * M), ((y + M) * 100) / (L + 2 * M)] };
}
