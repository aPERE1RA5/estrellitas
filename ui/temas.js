// Aplica el tema de temporada: colores del mapa, decorados, capa de fondo, accesorio de Estrellita y «ambiente»
// (copos, hojas, pétalos… que caen despacio). El cálculo de qué tema toca está en core/temporadas.js.
//
// Todo son dibujos SVG propios (ui/sprites.js). Se puede apagar con «Animaciones» o «reducir movimiento»: entonces no hay
// ambiente que caiga, pero los decorados y los fondos se ven igual.
import { ajustes } from '../core/ajustes.js';
import { temaPara, fijarTema, temaActual, TEMAS } from '../core/temporadas.js';
import { sprite, hojaForma } from './sprites.js';
import { urlTema, urlYo } from '../core/imagenes.js';

// Cada tema: colores del cielo y del suelo del mapa (4 franjas), los 6 decorados de las esquinas del mapa,
// los dibujos del patrón de fondo, el accesorio de Estrellita y lo que cae de ambiente.
export const APARIENCIA = {
  colegio: {
    mapa: ['#d6ecff', '#eaf6ff', '#e3f5d3', '#cfeab8'],
    deco: ['libro', 'manzana', 'lapiz', 'nube', 'estrella', 'nube'],
    patron: ['lapiz', 'manzana', 'estrella'], accesorio: 'gafas', ambiente: null,
  },
  otono: {
    mapa: ['#ffe6c8', '#fff1de', '#f3dcae', '#dfb985'],
    deco: ['arbolOtono', 'seta', 'hojaRoja', 'nube', 'paraguas', 'hojaNaranja'],
    patron: ['hojaNaranja', 'hojaRoja', 'seta', 'hojaAmarilla'], accesorio: 'hojas', ambiente: 'hojaNaranja',
  },
  halloween: {
    mapa: ['#2c2250', '#473077', '#5a3a73', '#3a2a4e'],
    deco: ['calabaza', 'caramelo', 'fantasma', 'luna', 'calabaza', 'murcielago'],
    patron: ['calabaza', 'fantasma', 'caramelo', 'murcielago'], accesorio: 'bruja', ambiente: null,
  },
  navidad: {
    mapa: ['#cfe6ff', '#eaf5ff', '#f7fbff', '#dcecf7'],
    deco: ['arbol', 'regalo', 'muneco', 'copo', 'regalo', 'copo'],
    patron: ['copo', 'regalo', 'estrella', 'arbol'], accesorio: 'papanoel', ambiente: 'copo',
  },
  invierno: {
    mapa: ['#c9dff5', '#e4effa', '#f4f8fc', '#d8e6f2'],
    deco: ['pinoNevado', 'muneco', 'copo', 'nube', 'copo', 'pinoNevado'],
    patron: ['copo', 'muneco', 'pinoNevado'], accesorio: 'gorro', ambiente: 'copo',
  },
  carnaval: {
    mapa: ['#ffd3ea', '#fff0c9', '#d9f3ff', '#e5d3ff'],
    deco: ['sombreroFiesta', 'globoRosa', 'antifaz', 'globoAzul', 'globoAmarillo', 'estrella'],
    patron: ['globoRosa', 'sombreroFiesta', 'antifaz', 'globoAzul'], accesorio: 'antifaz', ambiente: 'confeti',
  },
  primavera: {
    mapa: ['#d6f1ff', '#effaff', '#dff5c9', '#bfe8a0'],
    deco: ['florRosa', 'florAzul', 'mariposa', 'nube', 'florAmarilla', 'mariposa'],
    patron: ['florRosa', 'mariposa', 'florAmarilla', 'florAzul'], accesorio: 'flores', ambiente: 'petalo',
  },
  verano: {
    mapa: ['#aee6ff', '#d9f6ff', '#fff0b8', '#f2d684'],
    deco: ['palmera', 'helado', 'sol', 'nube', 'estrellaMar', 'sombrilla'],
    patron: ['sol', 'helado', 'estrellaMar', 'sombrilla'], accesorio: 'gafasSol', ambiente: null,
  },
};

// Colocación de los 6 decorados en el mapa: [x %, y %, tamaño relativo]. Son las mismas esquinas de siempre.
export const SITIOS_DECORADO = [[4, 92, 1.0], [96, 92, 0.85], [95, 8, 0.8], [4, 8, 0.9], [50, 96, 0.7], [62, 4, 0.6]];

const imagenHtml = (url) => `<img class="img-tema" src="${url}" alt="" draggable="false">`;

/**
 * Decorados del mapa del tema actual: [{ svg, x, y, s }] (vacío si no hay tema). Si la familia ha subido una imagen para
 * ese hueco (Familia → Temas de temporada), se usa en lugar del dibujo de la app (`svg` lleva entonces su <img>).
 */
export function decoradosDelMapa() {
  const id = temaActual();
  const a = APARIENCIA[id];
  if (!a) return [];
  return a.deco.map((d, k) => ({
    svg: urlTema(id, `deco-${k}`) ? imagenHtml(urlTema(id, `deco-${k}`)) : sprite(d),
    x: SITIOS_DECORADO[k][0], y: SITIOS_DECORADO[k][1], s: SITIOS_DECORADO[k][2],
  }));
}

/** Imágenes de la familia que usa el mapa con el tema actual (los dibujos de la app van dentro de la página: no hay nada que cargar). */
export const imagenesDelTema = () => {
  const id = temaActual();
  return id ? [...SITIOS_DECORADO.map((_, k) => urlTema(id, `deco-${k}`)), urlTema(id, 'visita') || urlYo(`tema-${id}`)].filter(Boolean) : [];
};

/** Personaje «de visita» del tema actual (imagen propia de la familia), junto a Estrellita en el mapa, o null. */
export function visitaDelMapa() {
  const id = temaActual();
  // Primero la imagen que la familia haya puesto para el tema; si no, ella misma vestida de la temporada (tema-<id>).
  const url = id && (urlTema(id, 'visita') || urlYo(`tema-${id}`));
  return url ? { html: imagenHtml(url), x: 87, y: 99, s: 0.65 } : null;
}

// ---------- Capa de fondo (patrón de dibujos pequeños, repetido) ----------
const LADO = 360;
const POS = [[20, 22, 62, -10], [150, 36, 54, 8], [262, 20, 60, 12], [92, 126, 56, 6], [214, 148, 64, -8], [302, 120, 50, 14],
  [12, 228, 58, 10], [132, 250, 62, -6], [250, 276, 54, 8], [62, 288, 56, -12], [180, 296, 50, 10], [300, 286, 58, -4]];

/** SVG (texto) del patrón de fondo de un tema, o null. */
export function patronDelTema(id) {
  const a = APARIENCIA[id];
  if (!a) return null;
  const piezas = POS.map(([x, y, t, g], k) => {
    const dentro = sprite(a.patron[k % a.patron.length]).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    return `<g transform="translate(${x} ${y}) rotate(${g} ${t / 2} ${t / 2}) scale(${t / 100})">${dentro}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${LADO}" height="${LADO}" viewBox="0 0 ${LADO} ${LADO}"><g opacity="0.22">${piezas.join('')}</g></svg>`;
}

/** Valor CSS de `background-image` con el patrón del tema actual, o null. */
export function capaDeFondo() {
  const svg = patronDelTema(temaActual());
  return svg ? `url("data:image/svg+xml,${encodeURIComponent(svg)}")` : null;
}
export const tamanoCapa = `${LADO}px ${LADO}px`;

// ---------- Accesorios de Estrellita (se dibujan sobre el cuerpo, en su caja de 200 × 200) ----------
const hojaEn = (cx, cy, giro, esc, color) => `<g transform="translate(${cx} ${cy}) rotate(${giro}) scale(${esc}) translate(-50 -50)">${hojaForma(color)}</g>`;
const floresEn = (cx, cy, r, color) => [0, 72, 144, 216, 288].map((g) => {
  const a = ((g - 90) * Math.PI) / 180;
  return `<circle cx="${(cx + r * 0.95 * Math.cos(a)).toFixed(1)}" cy="${(cy + r * 0.95 * Math.sin(a)).toFixed(1)}" r="${r * 0.75}" fill="${color}"/>`;
}).join('') + `<circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="#ffd23f"/>`;

const ACCESORIOS = {
  papanoel: `<path d="M66 50C68 26 92 8 126 14C114 22 116 36 136 50Z" fill="#e53935"/>`
    + `<path d="M58 48Q100 62 142 48L144 62Q100 76 56 62Z" fill="#fff"/><circle cx="128" cy="14" r="10" fill="#fff"/>`,
  bruja: `<ellipse cx="100" cy="50" rx="50" ry="10" fill="#4b2a8a"/><path d="M68 50C84 46 90 24 100 2C110 20 114 38 132 50Z" fill="#6a3fb5"/>`
    + `<path d="M82 42Q100 52 118 42L116 32Q100 40 84 32Z" fill="#ffb300"/>`,
  gorro: `<path d="M66 50C66 16 134 16 134 50Z" fill="#4fc3f7"/><path d="M62 46H138V60Q100 70 62 60Z" fill="#fff"/>`
    + `<path d="M80 30L84 48M100 22V46M120 30L116 48" fill="none" stroke="#1e88e5" stroke-width="3"/><circle cx="100" cy="16" r="10" fill="#fff"/>`,
  antifaz: `<path fill-rule="evenodd" fill="#7e57c2" d="M58 100C72 88 90 98 100 100C110 98 128 88 142 100C144 120 130 126 118 124C108 122 104 114 100 114C96 114 92 122 82 124C70 126 56 120 58 100ZM73 104a9 11 0 1 0 18 0a9 11 0 1 0 -18 0ZM109 104a9 11 0 1 0 18 0a9 11 0 1 0 -18 0Z"/>`
    + `<path d="M138 98C160 80 164 54 150 44C148 60 140 70 128 86Z" fill="#ff6fa5"/><circle cx="66" cy="100" r="3" fill="#ffd23f" stroke="none"/><circle cx="134" cy="102" r="3" fill="#ffd23f" stroke="none"/>`,
  flores: floresEn(78, 40, 11, '#ff7fb0') + floresEn(100, 30, 12, '#ffa6c9') + floresEn(122, 40, 11, '#ff7fb0')
    + `<path d="M60 52Q100 64 140 52" fill="none" stroke="#2f9140" stroke-width="4"/>`,
  hojas: hojaEn(78, 36, -35, 0.46, '#f08a24') + hojaEn(122, 36, 35, 0.46, '#d9442b') + hojaEn(100, 24, 0, 0.4, '#f4b73a'),
  gafas: `<circle cx="82" cy="104" r="17" fill="#fff" fill-opacity="0.28" stroke-width="4.5"/><circle cx="118" cy="104" r="17" fill="#fff" fill-opacity="0.28" stroke-width="4.5"/>`
    + `<path d="M99 102Q100 98 101 102M65 100L56 96M135 100L144 96" fill="none" stroke-width="4"/>`,
  gafasSol: `<rect x="64" y="92" width="34" height="26" rx="10" fill="#2d2a45"/><rect x="102" y="92" width="34" height="26" rx="10" fill="#2d2a45"/>`
    + `<path d="M98 100H102M64 98L56 94M136 98L144 94" fill="none" stroke-width="4"/><path d="M70 98L78 98M108 98L116 98" stroke="#fff" stroke-width="3" opacity="0.6"/>`,
};

/** SVG (trozo, sin envolver) del accesorio de Estrellita del tema actual. */
export function accesorioMascota() {
  const id = APARIENCIA[temaActual()]?.accesorio;
  return id ? `<g class="m-accesorio" stroke="#3d3557" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${ACCESORIOS[id]}</g>` : '';
}

// ---------- Ambiente: cosas que caen despacio por la pantalla ----------
const AMBIENTE = {
  confeti: () => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="14" width="24" height="9" rx="4" fill="${['#ff6fa5', '#4fc3f7', '#ffd23f', '#7e8bff'][Math.floor(Math.random() * 4)]}"/></svg>`,
  petalo: () => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><path d="M20 4C32 12 34 26 20 36C6 26 8 12 20 4Z" fill="#ffb3d1" stroke="#ff7fb0" stroke-width="2"/></svg>`,
};
const NUM_AMBIENTE = 9;

function quitarAmbiente() {
  document.getElementById('ambiente')?.remove();
}

function ponerAmbiente(id, propia = null) {
  quitarAmbiente();
  const sinMovimiento = ajustes().animaciones === false || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ((!id && !propia) || sinMovimiento) return;
  const capa = document.createElement('div');
  capa.id = 'ambiente';
  capa.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < NUM_AMBIENTE; i++) {
    const p = document.createElement('span');
    p.className = 'ambiente-pieza';
    p.innerHTML = propia ? imagenHtml(propia) : AMBIENTE[id] ? AMBIENTE[id]() : sprite(id);
    const tam = 26 + Math.round(Math.random() * 22);
    p.style.cssText = `left:${Math.round((i + Math.random() * 0.8) * (100 / NUM_AMBIENTE))}%;width:${tam}px;height:${tam}px;`
      + `--dx:${Math.round(Math.random() * 80 - 40)}px;--t:${16 + Math.round(Math.random() * 12)}s;--g:${Math.round(Math.random() * 360)}deg;`
      + `animation-delay:-${(Math.random() * 20).toFixed(1)}s`;
    capa.append(p);
  }
  document.body.append(capa);
}

// ---------- Aplicar ----------
/** Calcula el tema que toca (o el que se haya fijado en Familia) y lo aplica a toda la app. Devuelve su id (o null). */
export function aplicarTema(fecha = new Date()) {
  const id = temaPara(fecha, ajustes());
  fijarTema(id);
  const a = APARIENCIA[id];
  const estilo = document.body.style;
  if (a) a.mapa.forEach((c, k) => estilo.setProperty(`--mapa-${k + 1}`, c));
  else [1, 2, 3, 4].forEach((k) => estilo.removeProperty(`--mapa-${k}`));
  document.body.dataset.tema = id || 'ninguno';
  ponerAmbiente(a?.ambiente, id ? urlTema(id, 'ambiente') : null);
  return id;
}


/** Ella andando con la mochila vestida de la temporada de ahora (SVG para la portada), o null si no hay imagen. */
export function poseDeTemporada() {
  const id = temaActual();
  const url = id && urlYo(`tema-${id}`);
  return url ? `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ella"><image href="${url}" x="0" y="0" width="512" height="512"/></svg>` : null;
}
