// Pintar libre: un lienzo para el dedo o el S Pen (con presión), colores, tres grosores, goma,
// sellos con las pegatinas de su álbum, deshacer y guardar en «Mis cuadros».
//
// Se guarda como una lista de trazos (no como píxeles): así deshacer es instantáneo y gasta poca memoria.
// Coordenadas en una hoja fija de 1200 × 900 que se ajusta a la pantalla.
import { el, boton, animar } from './dom.js';
import { esPalma, presion } from './lapiz.js';
import { PALETA_LIBRE } from './colorear.js';
import { crearZoom } from './zoom.js';
import { urlIlustracion } from './ilustraciones.js';
import { hayEfectos, confeti } from './efectos.js';

export const ANCHO = 1200;
export const ALTO = 900;
const GROSORES = [10, 22, 44];

/** Dibuja la lista de trazos en un contexto 2D de ANCHO × ALTO unidades. */
export function dibujarTrazos(g, trazos, imagenes = new Map()) {
  g.fillStyle = '#fff';
  g.fillRect(0, 0, ANCHO, ALTO);
  for (const t of trazos) {
    if (t.sello) {
      const img = imagenes.get(t.sello);
      if (img?.complete && img.naturalWidth) g.drawImage(img, t.x - t.tam / 2, t.y - t.tam / 2, t.tam, t.tam);
      continue;
    }
    g.strokeStyle = t.goma ? '#fff' : t.color;
    g.fillStyle = g.strokeStyle;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const p = t.puntos;
    if (p.length === 1) {
      g.beginPath();
      g.arc(p[0][0], p[0][1], (t.grosor * p[0][2]) / 2, 0, Math.PI * 2);
      g.fill();
      continue;
    }
    // Tramos cortos con grosor variable (la presión del lápiz) y curvas por los puntos medios.
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = i > 1 ? [(p[i - 2][0] + p[i - 1][0]) / 2, (p[i - 2][1] + p[i - 1][1]) / 2] : p[0];
      const [x1, y1] = [(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2];
      g.lineWidth = t.grosor * p[i][2];
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(p[i - 1][0], p[i - 1][1], x1, y1);
      if (i === p.length - 1) g.lineTo(p[i][0], p[i][1]);
      g.stroke();
    }
  }
}

/**
 * Pantalla de pintar. sellos: emojis para estampar (sus pegatinas). guardar(blob) guarda el cuadro.
 */
export function pantallaPintar(raiz, { comun, decir, sonar, volver, guardar, sellos = [] }) {
  const trazos = [];
  let color = PALETA_LIBRE[0][1];
  let grosor = GROSORES[1];
  let modo = 'pincel'; // pincel | goma | sello
  let sello = null;
  const imagenes = new Map();
  for (const e of sellos) {
    const url = e.startsWith('blob:') ? e : urlIlustracion(e);
    if (!url) continue;
    const img = new Image();
    img.src = url;
    imagenes.set(e, img);
  }

  const lienzo = el('canvas.lienzo-pintar', { width: ANCHO, height: ALTO });
  lienzo.style.touchAction = 'none';
  const g = lienzo.getContext('2d');
  const visor = el('div.visor-pintar');
  const mundo = el('div', lienzo);
  visor.append(mundo);
  const zoom = crearZoom(visor, mundo, { sonar });
  const redibujar = () => dibujarTrazos(g, trazos, imagenes);

  const aHoja = (ev) => {
    const r = lienzo.getBoundingClientRect();
    return [((ev.clientX - r.left) / r.width) * ANCHO, ((ev.clientY - r.top) / r.height) * ALTO];
  };

  let actual = null;
  let puntero = null;
  lienzo.addEventListener('pointerdown', (ev) => {
    if (esPalma(ev) || puntero != null || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    ev.preventDefault();
    const [x, y] = aHoja(ev);
    if (modo === 'sello' && sello) {
      trazos.push({ sello, x, y, tam: grosor * 5 });
      sonar('toque');
      redibujar();
      return;
    }
    puntero = ev.pointerId;
    lienzo.setPointerCapture(ev.pointerId);
    actual = { color, grosor, goma: modo === 'goma', puntos: [[x, y, 0.6 + presion(ev) * 0.8]] };
    trazos.push(actual);
    redibujar();
  });
  lienzo.addEventListener('pointermove', (ev) => {
    if (ev.pointerId !== puntero || !actual) return;
    for (const e of ev.getCoalescedEvents?.() || [ev]) {
      const [x, y] = aHoja(e);
      const ultimo = actual.puntos.at(-1);
      if (Math.hypot(x - ultimo[0], y - ultimo[1]) < 2) continue;
      actual.puntos.push([x, y, 0.6 + presion(e) * 0.8]);
    }
    redibujar();
  });
  const terminar = (ev) => {
    if (ev.pointerId !== puntero) return;
    puntero = null;
    actual = null;
  };
  lienzo.addEventListener('pointerup', terminar);
  lienzo.addEventListener('pointercancel', terminar);

  // Herramientas
  const herramientas = new Map();
  const elegirHerramienta = (id) => { zoom.apagarMano(); herramientas.forEach((b, k) => b.classList.toggle('elegido', k === id)); };
  const colores = el('div.paleta.paleta-pintar', ...PALETA_LIBRE.map(([nombre, c], i) => {
    const b = boton(el('span.gota', { style: { background: c } }), () => {
      color = c;
      modo = 'pincel';
      colores.querySelectorAll('.elegido').forEach((x) => x.classList.remove('elegido'));
      b.classList.add('elegido');
      elegirHerramienta('pincel');
      decir(nombre);
    }, { clase: `color-paleta${i === 0 ? ' elegido' : ''}`, etiqueta: nombre });
    b.dataset.color = nombre;
    return b;
  }));
  const grosores = GROSORES.map((gr, i) => {
    const b = boton(el('span.punto-grosor', { style: { width: `${10 + i * 12}px`, height: `${10 + i * 12}px` } }), () => {
      grosor = gr;
      grosores.forEach((x) => x.classList.toggle('elegido', x === b));
    }, { clase: `herramienta${i === 1 ? ' elegido' : ''}`, etiqueta: ['Fino', 'Mediano', 'Gordo'][i] });
    return b;
  });
  const herramienta = (id, icono, etiqueta, accion) => {
    const b = boton(icono, accion, { clase: 'herramienta', etiqueta });
    herramientas.set(id, b);
    return b;
  };
  const botonSellos = sellos.length
    ? el('div.sellos', ...sellos.map((e) => {
      const b = boton(e.startsWith('blob:') ? el('img', { src: e, alt: '', draggable: 'false' }) : e, () => {
        modo = 'sello';
        sello = e;
        elegirHerramienta('');
        b.parentElement.querySelectorAll('.elegido').forEach((x) => x.classList.remove('elegido'));
        b.classList.add('elegido');
        sonar('toque');
      }, { clase: 'herramienta sello', etiqueta: 'Sello' });
      return b;
    }))
    : null;

  let avisoBorrar = 0;
  const barra = el('div.herramientas-pintar',
    herramienta('pincel', '🖌️', 'Pincel', () => { modo = 'pincel'; elegirHerramienta('pincel'); }),
    herramienta('goma', '🧽', 'Goma', () => { modo = 'goma'; elegirHerramienta('goma'); }),
    ...grosores,
    boton('↩️', () => {
      trazos.pop();
      redibujar();
      sonar('toque');
    }, { clase: 'herramienta', etiqueta: 'Deshacer' }),
    ...zoom.botones,
    boton('🗑️', (e) => {
      // Dos toques seguidos para borrarlo todo (así no se pierde un dibujo por un toque sin querer).
      const ahora = Date.now();
      if (ahora - avisoBorrar > 4000) {
        avisoBorrar = ahora;
        animar(e.currentTarget, 'ladea');
        decir(comun.borrarOtraVez);
        return;
      }
      avisoBorrar = 0;
      trazos.length = 0;
      redibujar();
      sonar('toque');
    }, { clase: 'herramienta', etiqueta: 'Borrar todo' }),
    boton('💾', async () => {
      if (!trazos.length) return;
      sonar('acierto');
      if (hayEfectos()) confeti(lienzo, { cantidad: 22 });
      const blob = await new Promise((r) => lienzo.toBlob((b) => (b?.type === 'image/webp' ? r(b) : lienzo.toBlob(r, 'image/jpeg', 0.88)), 'image/webp', 0.88));
      await guardar(blob);
      await decir(comun.pintarGuardado);
    }, { clase: 'herramienta guardar verde', etiqueta: 'Guardar en mi álbum' }));
  elegirHerramienta('pincel');

  raiz.replaceChildren(el('div.pantalla.pintar',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }), colores),
    el('main.mesa-pintar', el('div.marco-pintar', visor), barra),
    botonSellos));
  redibujar();
  for (const img of imagenes.values()) img.addEventListener('load', redibujar, { once: true });
  return { trazos };
}
