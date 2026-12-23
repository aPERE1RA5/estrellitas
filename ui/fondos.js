// Fondos temáticos: cada asignatura (y algunas pantallas) tiene su propio fondo, dibujado aquí con SVG: un degradado suave
// con símbolos del tema repartidos y muy tenues (letras, números, formas, puzles…). Son originales: no hay imágenes
// descargadas ni derechos de nadie, pesan unos pocos KB y se ven nítidos en cualquier pantalla.
//
// `aplicarFondo('letras')` cambia el fondo de toda la app. Un tema desconocido (o 'base') deja el fondo liso de siempre.
// Para un tema nuevo: añade su entrada en TEMAS (colores del degradado, tinta y lista de elementos).

import { capaDeFondo, tamanoCapa } from './temas.js';
import { urlFondo } from '../core/imagenes.js';

const FUENTE = "ui-rounded, 'SF Pro Rounded', Nunito, Quicksand, 'Segoe UI', system-ui, sans-serif";
const LADO = 360;

/** Elementos dibujables: cada uno recibe (x, y, tamaño, color, giro) y devuelve SVG. */
const FORMAS = {
  circulo: (x, y, t, c) => `<circle cx="${x}" cy="${y}" r="${t / 2}" fill="${c}"/>`,
  cuadrado: (x, y, t, c, g) => `<rect x="${x - t / 2}" y="${y - t / 2}" width="${t}" height="${t}" rx="${t / 7}" fill="${c}" transform="rotate(${g} ${x} ${y})"/>`,
  triangulo: (x, y, t, c, g) => `<polygon points="${x},${y - t / 2} ${x + t / 2},${y + t / 2} ${x - t / 2},${y + t / 2}" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round" transform="rotate(${g} ${x} ${y})"/>`,
  estrella: (x, y, t, c, g) => {
    const p = Array.from({ length: 10 }, (_, k) => {
      const r = (k % 2 ? 0.42 : 1) * t / 2;
      const a = ((-90 + 36 * k) * Math.PI) / 180;
      return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
    return `<polygon points="${p}" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round" transform="rotate(${g} ${x} ${y})"/>`;
  },
  corazon: (x, y, t, c, g) => `<path d="M${x} ${y + t * 0.42}C${x - t * 0.95} ${y - t * 0.05} ${x - t * 0.35} ${y - t * 0.7} ${x} ${y - t * 0.2}C${x + t * 0.35} ${y - t * 0.7} ${x + t * 0.95} ${y - t * 0.05} ${x} ${y + t * 0.42}Z" fill="${c}" transform="rotate(${g} ${x} ${y})"/>`,
  nube: (x, y, t, c) => `<g fill="${c}"><circle cx="${x - t * 0.25}" cy="${y}" r="${t * 0.28}"/><circle cx="${x + t * 0.05}" cy="${y - t * 0.12}" r="${t * 0.34}"/><circle cx="${x + t * 0.36}" cy="${y + t * 0.03}" r="${t * 0.24}"/><rect x="${x - t * 0.5}" y="${y}" width="${t}" height="${t * 0.27}" rx="${t * 0.13}"/></g>`,
  flor: (x, y, t, c) => `<g fill="${c}">${[0, 72, 144, 216, 288].map((g) => `<circle cx="${(x + t * 0.3 * Math.cos(((g - 90) * Math.PI) / 180)).toFixed(1)}" cy="${(y + t * 0.3 * Math.sin(((g - 90) * Math.PI) / 180)).toFixed(1)}" r="${t * 0.2}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${t * 0.14}" fill="#fff"/></g>`,
  puzle: (x, y, t, c, g) => `<g fill="${c}" transform="rotate(${g} ${x} ${y})"><rect x="${x - t * 0.4}" y="${y - t * 0.4}" width="${t * 0.8}" height="${t * 0.8}" rx="${t * 0.08}"/><circle cx="${x + t * 0.4}" cy="${y}" r="${t * 0.17}"/><circle cx="${x}" cy="${y - t * 0.4}" r="${t * 0.17}"/></g>`,
  flecha: (x, y, t, c, g) => `<path d="M${x - t * 0.5} ${y}H${x + t * 0.25}M${x + t * 0.05} ${y - t * 0.3}L${x + t * 0.5} ${y}L${x + t * 0.05} ${y + t * 0.3}" fill="none" stroke="${c}" stroke-width="${t * 0.14}" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${g} ${x} ${y})"/>`,
  onda: (x, y, t, c, g) => `<path d="M${x - t} ${y}q${t / 4} ${-t / 3} ${t / 2} 0t${t / 2} 0t${t / 2} 0t${t / 2} 0" fill="none" stroke="${c}" stroke-width="${t * 0.1}" stroke-linecap="round" stroke-dasharray="${t * 0.01} ${t * 0.22}" transform="rotate(${g} ${x} ${y})"/>`,
  lapiz: (x, y, t, c, g) => `<g transform="rotate(${g} ${x} ${y})"><rect x="${x - t * 0.5}" y="${y - t * 0.1}" width="${t * 0.8}" height="${t * 0.2}" rx="${t * 0.03}" fill="${c}"/><polygon points="${x + t * 0.3},${y - t * 0.1} ${x + t * 0.55},${y} ${x + t * 0.3},${y + t * 0.1}" fill="${c}"/></g>`,
};
const texto = (s) => (x, y, t, c, g) => `<text x="${x}" y="${y}" font-family="${FUENTE}" font-weight="900" font-size="${t}" fill="${c}" text-anchor="middle" dominant-baseline="central" transform="rotate(${g} ${x} ${y})">${s}</text>`;

// Posiciones fijas (en un cuadrado de 360) para que el fondo no baile entre pantallas: [x, y, tamaño, giro].
const SITIOS = [
  [48, 60, 46, -12], [170, 30, 34, 10], [292, 66, 50, 14], [112, 128, 38, -8], [236, 150, 44, 6], [330, 190, 32, -14],
  [40, 214, 40, 12], [150, 252, 48, -6], [262, 280, 36, 10], [78, 300, 44, 8], [196, 304, 34, -10], [320, 296, 42, 16],
];

const TEMAS = {
  base: null,
  mapa: null,
  // Sin dibujitos de la app: solo cambian si la familia sube su fondo (`fondo-mesa`, `fondo-taller`…).
  mesa: {}, cuentos: {}, taller: {}, album: {}, avatar: {},
  vocales: { degradado: ['#fff4ec', '#ffe3d3'], tinta: ['#ff8a65', '#ffb74d', '#f06292'], cosas: ['A', 'E', 'I', 'O', 'U'].map(texto) },
  letras: { degradado: ['#eaf7ff', '#d6efff'], tinta: ['#4fc3f7', '#7986cb', '#4db6ac'], cosas: ['M', 'P', 'S', 'T', 'L', 'B'].map(texto) },
  numeros: { degradado: ['#effaf0', '#d9f2dc'], tinta: ['#66bb6a', '#26a69a', '#9ccc65'], cosas: ['1', '2', '3', '4', '5', '6', '7'].map(texto) },
  'formas-colores': { degradado: ['#fbf0fd', '#f2e2f8'], tinta: ['#ba68c8', '#ef5350', '#42a5f5', '#ffca28', '#66bb6a'], cosas: [FORMAS.circulo, FORMAS.cuadrado, FORMAS.triangulo, FORMAS.estrella, FORMAS.corazon] },
  trazos: { degradado: ['#eaf8f6', '#d3f0ec'], tinta: ['#26a69a', '#4db6ac', '#80cbc4'], cosas: [FORMAS.onda, FORMAS.lapiz, FORMAS.estrella, FORMAS.onda] },
  palabras: { degradado: ['#fffbe6', '#fff0b8'], tinta: ['#ffb300', '#ff8a65', '#4fc3f7'], cosas: [FORMAS.nube, ...'SOL PAN MAR'.split(' ').map(texto), FORMAS.estrella] },
  'silabas-lectura': { degradado: ['#fff0f6', '#fde0ec'], tinta: ['#f06292', '#ba68c8', '#4fc3f7'], cosas: ['MA', 'PE', 'LI', 'SO', 'TU', 'NA'].map(texto) },
  logica: { degradado: ['#fdeef4', '#fadbe8'], tinta: ['#f06292', '#ba68c8', '#7986cb'], cosas: [FORMAS.puzle, FORMAS.flecha, FORMAS.circulo, FORMAS.triangulo, FORMAS.puzle] },
  calculo: { degradado: ['#fff4e1', '#ffe2b8'], tinta: ['#ffb74d', '#ff8a65', '#66bb6a'], cosas: ['+', '−', '3', '=', '5'].map(texto) },
  'nociones-espaciales': { degradado: ['#f1f4ff', '#dde6ff'], tinta: ['#7986cb', '#64b5f6', '#ffb74d'], cosas: [FORMAS.flecha, FORMAS.cuadrado, FORMAS.circulo, FORMAS.flecha] },
  'cuerpo-humano': { degradado: ['#fff0f0', '#ffdcdc'], tinta: ['#e57373', '#ef9a9a', '#ffb74d'], cosas: [FORMAS.corazon, FORMAS.circulo, FORMAS.estrella, FORMAS.corazon] },
  'cuerpo-emociones': { degradado: ['#fff0f6', '#fcdcea'], tinta: ['#f06292', '#ffb74d', '#7986cb'], cosas: [FORMAS.corazon, FORMAS.estrella, FORMAS.flor, FORMAS.circulo] },
  repaso: { degradado: ['#fff6df', '#ffe4f1'], tinta: ['#ffb300', '#f06292', '#7e8bff'], cosas: [FORMAS.estrella, FORMAS.corazon, FORMAS.circulo] },
  fin: { degradado: ['#fff8e1', '#ffe9b0'], tinta: ['#ffc928', '#ff8fb3', '#7e8bff'], cosas: [FORMAS.estrella, FORMAS.corazon, FORMAS.circulo, FORMAS.estrella] },
  reino: { degradado: ['#fdeefa', '#f1dcff'], tinta: ['#ec7fc9', '#b388ff', '#ffc928'], cosas: [FORMAS.estrella, FORMAS.corazon, FORMAS.nube, FORMAS.flor] },
};

/** SVG (como texto) de un tema, o null si no tiene dibujos. */
export function svgDeTema(nombre) {
  const t = TEMAS[nombre];
  if (!t?.cosas) return null;
  const piezas = SITIOS.map(([x, y, tam, giro], k) => {
    const cosa = t.cosas[k % t.cosas.length];
    return cosa(x, y, tam, t.tinta[(k * 7) % t.tinta.length], giro);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${LADO}" height="${LADO}" viewBox="0 0 ${LADO} ${LADO}"><g opacity="0.16">${piezas.join('')}</g></svg>`;
}

export const hayFondo = (nombre) => !!TEMAS[nombre]?.cosas;

/**
 * Cambia el fondo de la app. Si hay un tema de temporada, se añade su capa de dibujos cartoon por encima del degradado
 * (y, en las pantallas sin tema propio como el álbum o el taller, es lo único que se ve sobre el color liso).
 */
export function aplicarFondo(nombre) {
  const t = TEMAS[nombre];
  const estilo = document.body.style;
  const capaTema = capaDeFondo();
  const imagenes = [];
  const tamanos = [];
  const propio = t ? urlFondo(nombre) : null; // fondo ilustrado de la familia: sustituye al degradado, a sus dibujitos y a la capa de temporada
  if (capaTema && !propio) { imagenes.push(capaTema); tamanos.push(tamanoCapa); }
  if (propio) {
    imagenes.push(`url("${propio}")`);
    tamanos.push('cover');
  } else if (t?.degradado) {
    imagenes.push(`url("data:image/svg+xml,${encodeURIComponent(svgDeTema(nombre))}")`, `linear-gradient(180deg, ${t.degradado[0]}, ${t.degradado[1]})`);
    tamanos.push(`${LADO}px ${LADO}px`, '100% 100%');
  }
  estilo.backgroundImage = imagenes.join(', ');
  estilo.backgroundSize = tamanos.join(', ');
  estilo.backgroundPosition = propio ? 'center' : '';
  document.body.dataset.fondo = t?.degradado || propio ? nombre : 'base';
}
