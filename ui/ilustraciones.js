// Ilustraciones en lugar de emojis.
//
// Cada emoji del texto de la app se sustituye por su ilustración (imagenes/emoji/<código>.svg, ver
// tools/generar-ilustraciones.mjs): así los dibujos se ven igual en cualquier tablet y con más calidad
// que los emojis del sistema. Es automático: se escribe el emoji en el contenido o en el código y aquí se
// cambia por su imagen, también cuando se añaden pantallas nuevas (un MutationObserver vigila los cambios).
// Si un emoji no tiene ilustración o no carga, se deja el emoji de texto: nunca falta nada.
//
// En dibujos SVG (juegos de trazar, laberinto y unir puntos) no se puede meter una <img> dentro de un
// <text>: allí se usa `svgEmoji()`, que crea una <image> o, si no hay ilustración, un <text>.
import { EMOJI, claveEmoji } from '../core/emoji.js';
import { svg } from './dom.js';

const BASE = 'imagenes/emoji/';
let disponibles = new Set();
let creditos = [];
const fallidas = new Set(); // ilustraciones que no han cargado: se vuelve al emoji de texto

/** Carga el índice y empieza a sustituir. Se llama una vez, al arrancar. */
export async function iniciarIlustraciones() {
  try {
    const r = await fetch(`${BASE}indice.json`);
    if (r.ok) {
      const indice = await r.json();
      disponibles = new Set(indice.claves);
      creditos = indice.creditos || [];
    }
  } catch {
    /* sin ilustraciones: se ven los emojis del sistema */
  }
  if (!disponibles.size) return;
  parsear(document.body);
  new MutationObserver(alCambiar).observe(document.body, { childList: true, subtree: true, characterData: true });
}

/** Quién hizo las ilustraciones (para la pantalla Familia): [{ nombre, autor, licencia, cuantos }]. */
export const creditosIlustraciones = () => creditos;

/** Dirección de la ilustración de un emoji, o null si no la hay. */
export function urlIlustracion(emoji) {
  const clave = claveEmoji(emoji);
  return disponibles.has(clave) && !fallidas.has(clave) ? `${BASE}${clave}.svg` : null;
}

function imagen(emoji, url) {
  const img = document.createElement('img');
  img.className = 'emoji-img';
  img.src = url;
  img.alt = emoji;
  img.draggable = false;
  img.addEventListener('error', () => {
    fallidas.add(claveEmoji(emoji));
    img.replaceWith(document.createTextNode(emoji));
  }, { once: true });
  return img;
}

const NO_TOCAR = 'svg, textarea, script, style, option, select, code, .sin-ilustrar';

function parsearTexto(nodo) {
  const texto = nodo.nodeValue;
  if (!texto || texto.search(EMOJI) < 0) return;
  const padre = nodo.parentElement;
  if (!padre || padre.closest(NO_TOCAR)) return;
  const trozos = document.createDocumentFragment();
  let desde = 0;
  let cambiado = false;
  for (const m of texto.matchAll(EMOJI)) {
    const url = urlIlustracion(m[0]);
    if (!url) continue;
    if (m.index > desde) trozos.append(texto.slice(desde, m.index));
    trozos.append(imagen(m[0], url));
    desde = m.index + m[0].length;
    cambiado = true;
  }
  if (!cambiado) return;
  if (desde < texto.length) trozos.append(texto.slice(desde));
  nodo.replaceWith(trozos);
}

/** Sustituye los emojis de todos los textos dentro de `raiz`. */
export function parsear(raiz) {
  const nodos = [];
  const recorrido = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (recorrido.nextNode()) nodos.push(recorrido.currentNode);
  nodos.forEach(parsearTexto);
}

function alCambiar(cambios) {
  for (const c of cambios) {
    if (c.type === 'characterData') parsearTexto(c.target);
    else {
      for (const n of c.addedNodes) {
        if (n.nodeType === Node.TEXT_NODE) parsearTexto(n);
        else if (n.nodeType === Node.ELEMENT_NODE) parsear(n);
      }
    }
  }
}

/**
 * Un emoji dentro de un SVG, centrado en (x, y) y de `tam` unidades.
 * Devuelve { nodo, mover(x, y) }: `nodo` se añade al SVG y `mover` lo recoloca (para personajes que se mueven).
 */
export function svgEmoji(emoji, x, y, tam, clase = '') {
  const url = urlIlustracion(emoji);
  const nodo = url
    ? svg('image', { href: url, width: tam, height: tam, class: clase })
    : svg('text', { class: clase, 'font-size': tam, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, emoji);
  const mover = (nx, ny) => {
    nodo.setAttribute('x', url ? nx - tam / 2 : nx);
    nodo.setAttribute('y', url ? ny - tam / 2 : ny);
  };
  mover(x, y);
  return { nodo, mover };
}
