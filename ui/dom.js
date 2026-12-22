// Pequeñas utilidades para crear elementos sin frameworks.

/**
 * el('button.grande', { onclick, 'aria-label': 'Inicio' }, 'texto', otroNodo)
 * El primer argumento admite "etiqueta.clase1.clase2#id".
 */
export function el(selector, atributos = {}, ...hijos) {
  const [, etiqueta = 'div', resto = ''] = selector.match(/^([a-z0-9-]*)(.*)$/i);
  // Los atributos son opcionales: el('div', hijo1, hijo2) también vale.
  if (atributos == null || typeof atributos !== 'object' || atributos instanceof Node || Array.isArray(atributos)) {
    hijos.unshift(atributos);
    atributos = {};
  }
  const nodo = document.createElement(etiqueta || 'div');
  for (const parte of resto.match(/[.#][^.#]+/g) || []) {
    if (parte[0] === '.') nodo.classList.add(parte.slice(1));
    else nodo.id = parte.slice(1);
  }
  for (const [k, v] of Object.entries(atributos || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) nodo.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') {
      for (const [prop, valor] of Object.entries(v)) {
        if (prop.startsWith('--')) nodo.style.setProperty(prop, valor);
        else nodo.style[prop] = valor;
      }
    }
    else if (k === 'html') nodo.innerHTML = v;
    else nodo.setAttribute(k, v === true ? '' : v);
  }
  for (const h of hijos.flat()) if (h != null && h !== false) nodo.append(h);
  return nodo;
}

/** Botón grande de icono. Se activa al levantar el dedo (pointerup) para ir rápido en tablet. */
export function boton(contenido, alPulsar, { clase = '', etiqueta } = {}) {
  const b = el(`button.boton${clase ? '.' + clase.split(' ').join('.') : ''}`, {
    type: 'button',
    'aria-label': etiqueta,
  });
  if (typeof contenido === 'string') b.textContent = contenido;
  else if (Array.isArray(contenido)) b.append(...contenido.filter((h) => h != null && h !== false));
  else b.append(contenido);
  b.addEventListener('click', (e) => {
    e.preventDefault();
    alPulsar?.(e);
  });
  return b;
}

// Las pruebas automáticas ponen esta marca para que las pausas de la app sean más cortas (la niña nunca la tiene).
const RAPIDO = (() => { try { return localStorage.getItem('estrellitas-rapido') === '1'; } catch { return false; } })();

export const esperar = (ms, senal) =>
  new Promise((resolver) => {
    const t = setTimeout(resolver, RAPIDO ? Math.min(ms, Math.max(60, ms * 0.5)) : ms);
    senal?.addEventListener('abort', () => {
      clearTimeout(t);
      resolver();
    }, { once: true });
  });

export const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];

export function barajar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Reinicia una animación CSS en un elemento. */
export function animar(nodo, clase) {
  nodo.classList.remove(clase);
  void nodo.offsetWidth;
  nodo.classList.add(clase);
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Crea un elemento SVG: svg('circle', { cx: 5, cy: 5, r: 3 }, hijos…). Los textos pasan a ser nodos de texto. */
export function svg(etiqueta, atributos = {}, ...hijos) {
  const nodo = document.createElementNS(SVG_NS, etiqueta);
  for (const [k, v] of Object.entries(atributos)) if (v != null && v !== false) nodo.setAttribute(k, v);
  for (const h of hijos.flat()) if (h != null && h !== false) nodo.append(h);
  return nodo;
}

/** Convierte las coordenadas de un evento a las del sistema de coordenadas (viewBox) de un SVG. */
export function aUnidades(lienzo, ev) {
  const m = lienzo.getScreenCTM();
  if (!m) return [0, 0];
  const p = lienzo.createSVGPoint();
  p.x = ev.clientX;
  p.y = ev.clientY;
  const q = p.matrixTransform(m.inverse());
  return [q.x, q.y];
}

/** ¿Es un color claro (#rrggbb)? Sobre él, el texto blanco apenas se lee: se usa texto oscuro (contraste > 4,5). */
export function esClaro(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return false;
  const [r, g, b] = [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3;
}

/** Abre el selector de fotos de la tablet (galería o cámara). */
export function elegirArchivos({ varios = false } = {}) {
  return new Promise((resolver) => {
    const entrada = el('input', { type: 'file', accept: 'image/*', multiple: varios, hidden: true });
    entrada.addEventListener('change', () => {
      resolver([...entrada.files]);
      entrada.remove();
    });
    // Si se cierra sin elegir, algunos navegadores no avisan: no pasa nada, la promesa queda sin usar.
    document.body.append(entrada);
    entrada.click();
  });
}
