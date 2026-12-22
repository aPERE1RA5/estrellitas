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
//
// Orden de preferencia para cada dibujo: 1) la foto que la familia puso en la tablet para ese dibujo (Mis imágenes),
// 2) una foto del repositorio (imagenes/fotos/, ver tools/anadir-fotos.mjs), 3) la ilustración, 4) el emoji de texto.
import { EMOJI, claveEmoji } from '../core/emoji.js';
import { urlDibujo, urlVigente } from '../core/imagenes.js';
import { svg } from './dom.js';

const BASE = 'imagenes/emoji/';
const BASE_FOTOS = 'imagenes/fotos/';
let disponibles = new Set();
let fotos = new Map(); // clave -> archivo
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
  try {
    const r = await fetch(`${BASE_FOTOS}indice.json`);
    if (r.ok) fotos = new Map(Object.entries((await r.json()).fotos || {}));
  } catch {
    /* sin fotos en el repositorio */
  }
  parsear(document.body);
  new MutationObserver(alCambiar).observe(document.body, { childList: true, subtree: true, characterData: true });
}

/** Quién hizo las ilustraciones (para la pantalla Familia): [{ nombre, autor, licencia, cuantos }]. */
export const creditosIlustraciones = () => creditos;

/** Dirección de la ilustración de la app (no de una foto) para un emoji, o null si no la hay. */
export function urlIlustracionApp(emoji) {
  const clave = claveEmoji(emoji);
  const u = disponibles.has(clave) ? `${BASE}${clave}.svg` : null;
  return u && !fallidas.has(u) ? u : null;
}

const transparencias = new Map();
/**
 * ¿La imagen tiene zonas transparentes (un recorte)? Una foto con fondo opaco es un cuadrado entero: como silueta
 * (juego de sombras) saldría un cuadrado negro. Si no se puede comprobar, se da por buena.
 */
export function tieneTransparencia(url) {
  if (!transparencias.has(url)) {
    transparencias.set(url, new Promise((resolver) => {
      const img = new Image();
      img.onload = () => {
        try {
          const lienzo = document.createElement('canvas');
          lienzo.width = lienzo.height = 32;
          const c = lienzo.getContext('2d', { willReadFrequently: true });
          c.drawImage(img, 0, 0, 32, 32);
          const d = c.getImageData(0, 0, 32, 32).data;
          let poco = 0;
          for (let k = 3; k < d.length; k += 4) if (d[k] < 200) poco++;
          resolver(poco > 20); // al menos unos cuantos píxeles transparentes
        } catch {
          resolver(true);
        }
      };
      img.onerror = () => resolver(true);
      img.src = url;
    }));
  }
  return transparencias.get(url);
}

/** Dirección de la ilustración de un emoji, o null si no la hay. */
export function urlIlustracion(emoji) {
  const clave = claveEmoji(emoji);
  const candidatas = [
    urlDibujo(emoji),
    fotos.has(clave) ? BASE_FOTOS + fotos.get(clave) : null,
    disponibles.has(clave) ? `${BASE}${clave}.svg` : null,
  ];
  return candidatas.find((u) => u && !fallidas.has(u)) || null;
}

/** ¿Es una foto (y no una ilustración)? Las fotos se recortan redondeadas. */
export const esFoto = (url) => !!url && !url.endsWith('.svg');

// Dibujos que se van a ver pronto. Abrir una pantalla con 25 ilustraciones nuevas hace que el navegador las monte todas de golpe
// (~10 ms cada una en la tablet): si se cargan antes, de una en una y sin nada que hacer, la pantalla sale ya con ellas.
// Se guarda la imagen (no solo se pide) para que el navegador no la suelte; las más antiguas se olvidan al pasar del tope.
const listas = new Map(); // url -> <img> cargada
const TOPE_LISTAS = 160; // el mapa (~25), los iconos de los juegos (~25) y el álbum entero (~95)
const porCargar = [];
let cargando = false;
let enPausa = false;
const cuandoPueda = (fn) => (globalThis.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 200));

/** Deja listos esos dibujos (emojis o direcciones de imagen) en los ratos libres. */
export function prepararDibujos(dibujos) {
  for (const d of dibujos) {
    const url = d && (/^[a-z]+:|[/.]/i.test(d) ? d : urlIlustracion(d));
    if (url && !listas.has(url) && !porCargar.includes(url)) porCargar.push(url);
  }
  seguirPreparando();
}
function seguirPreparando() {
  if (cargando || enPausa || !porCargar.length) return;
  cargando = true;
  cuandoPueda(cargarSiguiente);
}
/** Mientras se instala una versión nueva no se piden dibujos: tener ocupado al service worker viejo impide que entre la nueva. */
export function pausarDibujos(si) {
  enPausa = si;
  seguirPreparando();
}
function cargarSiguiente() {
  let url = enPausa ? null : porCargar.shift();
  while (url && !urlVigente(url)) url = porCargar.shift(); // la familia la ha borrado o cambiado mientras esperaba su turno
  if (!url) { cargando = false; return; }
  const img = new Image();
  const seguir = () => cuandoPueda(cargarSiguiente);
  img.onload = seguir;
  img.onerror = () => { listas.delete(url); seguir(); };
  listas.set(url, img);
  if (listas.size > TOPE_LISTAS) listas.delete(listas.keys().next().value);
  img.src = url;
}

function imagen(emoji, url) {
  const img = document.createElement('img');
  img.className = esFoto(url) ? 'emoji-img foto' : 'emoji-img';
  img.src = url;
  img.alt = emoji;
  img.draggable = false;
  img.addEventListener('error', () => {
    fallidas.add(url);
    const otra = urlIlustracion(emoji); // si falla una foto, se intenta con la ilustración
    img.replaceWith(otra ? imagen(emoji, otra) : document.createTextNode(emoji));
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
    ? svg('image', { href: url, width: tam, height: tam, class: clase, preserveAspectRatio: 'xMidYMid slice' })
    : svg('text', { class: clase, 'font-size': tam, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, emoji);
  const mover = (nx, ny) => {
    nodo.setAttribute('x', url ? nx - tam / 2 : nx);
    nodo.setAttribute('y', url ? ny - tam / 2 : ny);
  };
  mover(x, y);
  return { nodo, mover };
}
