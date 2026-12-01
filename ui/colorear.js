// Piezas comunes para colorear: la lámina en SVG, la paleta de colores y guardar el resultado como imagen.
// Las usan el juego «colorear» (games/colorear.js) y el taller de pintura (ui/taller.js).
import { el, svg, boton } from './dom.js';

export const BLANCO = '#ffffff';

/** Paleta libre del taller (colores vivos y alguno suave para princesas y maquillaje). */
export const PALETA_LIBRE = [
  ['rojo', '#e53935'], ['naranja', '#fb8c00'], ['amarillo', '#fdd835'], ['verde', '#43a047'], ['azul claro', '#4fc3f7'],
  ['azul', '#1e88e5'], ['morado', '#8e24aa'], ['rosa', '#f48fb1'], ['fucsia', '#e91e63'], ['marrón', '#795548'],
  ['negro', '#3d3557'], ['gris', '#b0bec5'], ['blanco', '#ffffff'], ['dorado', '#ffc928'],
];

/**
 * Dibuja una lámina (ver ui/laminas.js). Devuelve { lienzo, partes: Map(id → path), pintar(id, color) }.
 * Al tocar una parte se llama a alTocar(parte, ev).
 */
export function crearLamina(lamina, { alTocar } = {}) {
  const partes = new Map();
  const lienzo = svg('svg', { class: 'lamina', viewBox: '0 0 200 160', 'aria-hidden': 'true' });
  for (const p of lamina.partes) {
    const nodo = svg('path', { d: p.d, class: `parte${p.fondo ? ' fondo' : ''}`, fill: BLANCO, 'fill-rule': 'nonzero' });
    nodo.dataset.parte = p.id; // lo usa la prueba automática
    nodo.addEventListener('click', (ev) => alTocar?.(p, ev, nodo));
    partes.set(p.id, nodo);
    lienzo.append(nodo);
  }
  for (const d of lamina.lineas || []) lienzo.append(svg('path', { d, class: 'linea-lamina' }));
  const pintar = (id, color) => {
    const nodo = partes.get(id);
    nodo.setAttribute('fill', color);
    nodo.classList.remove('rellena');
    void nodo.getBBox?.();
    nodo.classList.add('rellena');
  };
  return { lienzo, partes, pintar };
}

/**
 * Paleta de botones de color. colores: [{ id, color, nombre }]. Devuelve { nodo, elegir(id), botones: Map }.
 * alElegir(color) se llama al tocar uno.
 */
export function crearPaleta(colores, alElegir) {
  const botones = new Map();
  const nodo = el('div.paleta');
  const elegir = (id) => botones.forEach((b, k) => b.classList.toggle('elegido', k === id));
  for (const c of colores) {
    const b = boton(el('span.gota', { style: { background: c.color } }), () => {
      elegir(c.id);
      alElegir(c);
    }, { clase: 'color-paleta', etiqueta: c.nombre });
    b.dataset.color = c.id; // lo usa la prueba automática
    botones.set(c.id, b);
    nodo.append(b);
  }
  return { nodo, elegir, botones };
}

/** Convierte un SVG de la página en una imagen (Blob) para guardarla en «Mis cuadros». */
export async function svgAImagen(lienzo, ancho = 1000) {
  const copia = lienzo.cloneNode(true);
  copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copia.setAttribute('width', ancho);
  copia.setAttribute('height', Math.round((ancho * 160) / 200));
  // Los estilos de las líneas están en el CSS: aquí se ponen en el propio dibujo.
  copia.querySelectorAll('.parte').forEach((p) => {
    p.setAttribute('stroke', '#3d3557');
    p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linejoin', 'round');
  });
  copia.querySelectorAll('.linea-lamina').forEach((p) => {
    Object.entries({ fill: 'none', stroke: '#3d3557', 'stroke-width': '2', 'stroke-linecap': 'round' }).forEach(([k, v]) => p.setAttribute(k, v));
  });
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copia)], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = ancho;
    c.height = Math.round((ancho * 160) / 200);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob((b) => (b?.type === 'image/webp' ? r(b) : c.toBlob(r, 'image/jpeg', 0.88)), 'image/webp', 0.88));
  } finally {
    URL.revokeObjectURL(url);
  }
}
