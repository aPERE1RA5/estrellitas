// Piezas comunes para colorear: la lámina en SVG, la paleta de colores y guardar el resultado como imagen.
// Las usan el juego «colorear» (games/colorear.js) y el taller de pintura (ui/taller.js).
import { el, svg, boton, aUnidades } from './dom.js';
import { esPalma, presion } from './lapiz.js';

let contadorLamina = 0;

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
  const uid = `cl${++contadorLamina}`;
  // Cada zona recorta lo que se pinta con el lápiz: así el color se queda dentro de la línea, como un buen coloreado.
  lienzo.append(svg('defs', {}, ...lamina.partes.map((p) => svg('clipPath', { id: `${uid}-${p.id}` }, svg('path', { d: p.d })))));
  for (const p of lamina.partes) {
    const nodo = svg('path', { d: p.d, class: `parte${p.fondo ? ' fondo' : ''}`, fill: BLANCO, 'fill-rule': 'nonzero' });
    nodo.dataset.parte = p.id; // lo usa la prueba automática
    nodo.addEventListener('click', (ev) => alTocar?.(p, ev, nodo));
    partes.set(p.id, nodo);
    lienzo.append(nodo);
  }
  const capaLapiz = svg('g', { class: 'capa-lapiz' });
  for (const d of lamina.lineas || []) lienzo.append(svg('path', { d, class: 'linea-lamina' }));
  // Láminas dibujadas (ui/laminas-dibujos.js): las líneas son una imagen transparente encima de las zonas.
  if (lamina.imagen) {
    lienzo.classList.add('con-imagen');
    lienzo.append(svg('image', { href: lamina.imagen, x: 0, y: 0, width: 200, height: 160, class: 'linea-lamina linea-img', preserveAspectRatio: 'none' }));
  }
  // Trazos de lápiz (dedo o S Pen): se pintan encima del relleno y debajo de las líneas del dibujo.
  const primeraLinea = lienzo.querySelector('.linea-lamina');
  lienzo.insertBefore(capaLapiz, primeraLinea);
  const lapiz = { activo: false, color: '#e53935', grosor: 7 };
  let actual = null;
  const parteBajo = (ev) => document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.parte')?.dataset.parte || null;
  // Cada trazo del lápiz es un grupo; dentro, un trozo por cada zona que cruza, recortado a esa zona
  // (así el color no se sale de la línea, pero se puede pintar de una zona a otra sin soltar el lápiz).
  const trozo = (grupo, parte, [x, y], ev) => {
    const g = svg('g', { 'clip-path': `url(#${uid}-${parte})` });
    const linea = svg('polyline', {
      points: `${x.toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`, fill: 'none', stroke: lapiz.color,
      'stroke-width': (lapiz.grosor * (0.7 + presion(ev) * 0.6)).toFixed(1), 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    });
    g.append(linea);
    grupo.append(g);
    return { linea, parte };
  };
  lienzo.addEventListener('pointerdown', (ev) => {
    if (!lapiz.activo || esPalma(ev) || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    const parte = parteBajo(ev);
    if (!parte) return;
    ev.preventDefault();
    lienzo.setPointerCapture(ev.pointerId);
    const grupo = svg('g', { class: 'trazo-lapiz' });
    capaLapiz.append(grupo);
    const p = aUnidades(lienzo, ev);
    actual = { id: ev.pointerId, grupo, ultimo: p, ...trozo(grupo, parte, p, ev) };
  });
  lienzo.addEventListener('pointermove', (ev) => {
    if (!actual || ev.pointerId !== actual.id) return;
    for (const e of ev.getCoalescedEvents?.() || [ev]) {
      const p = aUnidades(lienzo, e);
      const parte = parteBajo(e);
      if (parte && parte !== actual.parte) {
        // Cruza a otra zona: sigue el trazo allí, empezando donde estaba.
        Object.assign(actual, trozo(actual.grupo, parte, actual.ultimo, e));
      }
      actual.linea.setAttribute('points', `${actual.linea.getAttribute('points')} ${p[0].toFixed(1)},${p[1].toFixed(1)}`);
      actual.ultimo = p;
    }
  });
  const soltar = (ev) => { if (actual && ev.pointerId === actual.id) actual = null; };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);
  const deshacerLapiz = () => capaLapiz.lastElementChild?.remove();

  const pintar = (id, color) => {
    const nodo = partes.get(id);
    nodo.setAttribute('fill', color);
    nodo.classList.remove('rellena');
    void nodo.getBBox?.();
    nodo.classList.add('rellena');
  };
  return { lienzo, partes, pintar, lapiz, deshacerLapiz };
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
  copia.removeAttribute('style');
  copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copia.setAttribute('width', ancho);
  copia.setAttribute('height', Math.round((ancho * 160) / 200));
  // Los estilos de las líneas están en el CSS: aquí se ponen en el propio dibujo.
  if (!copia.classList.contains('con-imagen')) copia.querySelectorAll('.parte').forEach((p) => {
    p.setAttribute('stroke', '#3d3557');
    p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linejoin', 'round');
  });
  copia.querySelectorAll('path.linea-lamina').forEach((p) => {
    Object.entries({ fill: 'none', stroke: '#3d3557', 'stroke-width': '2', 'stroke-linecap': 'round' }).forEach(([k, v]) => p.setAttribute(k, v));
  });
  // Una imagen externa no se carga dentro de un SVG convertido en imagen: se incrusta.
  for (const im of copia.querySelectorAll('image.linea-img')) {
    const b = await (await fetch(im.getAttribute('href'))).blob();
    im.setAttribute('href', await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }));
  }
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
