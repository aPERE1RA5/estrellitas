// Taller → «Colorear mis personajes»: un personaje de Favoritos (los que sube la familia, también los de Disney y parecidos)
// se convierte en un DIBUJO DE LÍNEAS para colorearlo en grande, con el original al lado como modelo.
//
// Cómo funciona (todo en la tablet, nada se sube a ningún sitio):
//  1. Se dibuja el personaje en un lienzo de 900 px; donde es transparente queda «fuera».
//  2. Se buscan los bordes (core/relleno.js): contornos, ojos, ropa… Con «más / menos líneas» se ajusta el detalle.
//  3. Se colorea con lápiz (dedo o S Pen, pinta solo dentro del personaje), bote de pintura (rellena la zona entre líneas),
//     goma, tres grosores y deshacer. Se guarda en «Mis cuadros».
import { el, boton, animar } from './dom.js';
import { esPalma, presion } from './lapiz.js';
import { PALETA_LIBRE } from './colorear.js';
import { aBlob } from './recortar.js';
import { hayEfectos, confeti } from './efectos.js';
import { bordes, engordar, rellenar, fondoExterior } from '../core/relleno.js';
import { clavesFavoritos, urlImagen } from '../core/imagenes.js';
import { coleccion, personajesGanados } from '../core/coleccion.js';

const N = 900;
const DETALLES = [130, 80, 50]; // umbrales: simple, normal, detallado
const GROSORES = [10, 22, 44];

const cargar = (url) => new Promise((res, rej) => {
  const i = new Image();
  i.onload = () => res(i);
  i.onerror = rej;
  i.src = url;
});

/**
 * Primera pantalla: elegir el personaje. Solo se pueden colorear los que se han ganado jugando (los mismos que salen en
 * el álbum → «Mis personajes»); los demás se ven en silueta y se ganan al terminar sesiones.
 */
export async function pantallaElegirPersonaje(raiz, { comun, volver, guardar, decir, sonar }) {
  const claves = clavesFavoritos();
  const ganados = new Set(personajesGanados(await coleccion(), claves));
  const abrir = (k) => {
    sonar('toque');
    colorearPersonaje(raiz, { clave: k, comun, volver: () => pantallaElegirPersonaje(raiz, { comun, volver, guardar, decir, sonar }), guardar, decir, sonar });
  };
  raiz.replaceChildren(el('div.pantalla.taller',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }),
      el('span.ayuda.contador-personajes', `${ganados.size} de ${claves.length}`)),
    claves.length
      ? el('main.baldosas.personajes-colorear', ...claves.map((k) => {
        const tiene = ganados.has(k);
        const b = boton(el('img', { src: urlImagen(k), alt: '', draggable: 'false' }), () => {
          if (tiene) return abrir(k);
          sonar('casi');
          animar(b, 'casi');
          decir(comun.personajeBloqueado);
        }, { clase: `baldosa personaje-elegir${tiene ? '' : ' bloqueado'}`, etiqueta: tiene ? 'Colorear este personaje' : 'Personaje por ganar' });
        b.style.setProperty('--color', '#ffffff');
        if (tiene) b.dataset.personaje = k; // lo usa la prueba automática
        return b;
      }))
      : el('main.sin-personajes', el('p.ayuda', 'Aún no hay personajes. Sube imágenes en Familia → Mis imágenes → ⭐ Favoritos; se ganan jugando y entonces se pueden colorear aquí.'))));
  decir(ganados.size ? comun.colorearPersonaje : comun.personajeBloqueado);
}

async function colorearPersonaje(raiz, { clave, comun, volver, guardar, decir, sonar }) {
  const url = urlImagen(clave);
  const img = await cargar(url);

  // 1. Personaje centrado en el lienzo, a la mayor escala que quepa.
  const base = document.createElement('canvas');
  base.width = base.height = N;
  const gb = base.getContext('2d', { willReadFrequently: true });
  const k = Math.min((N - 30) / img.naturalWidth, (N - 30) / img.naturalHeight);
  const [w, h] = [img.naturalWidth * k, img.naturalHeight * k];
  gb.drawImage(img, (N - w) / 2, (N - h) / 2, w, h);
  const datos = gb.getImageData(0, 0, N, N).data;
  const blanco = new Uint8ClampedArray(datos.length); // el personaje sobre blanco, para buscar bordes sin el fondo transparente
  for (let i = 0; i < N * N; i++) {
    const a = datos[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) blanco[i * 4 + c] = datos[i * 4 + c] * a + 255 * (1 - a);
    blanco[i * 4 + 3] = 255;
  }
  // «Dentro» = el personaje: lo que no es el fondo (transparente o blanco) que toca los bordes de la imagen.
  const mascara = fondoExterior(blanco, N, N).map((f) => (f ? 0 : 1));
  // Un pequeño margen hacia dentro para que el relleno no toque el borde difuminado.
  const dentro = mascara;

  // 2. Capas: color (debajo), líneas (encima).
  const crear = (clase) => { const c = el(`canvas.${clase}`, { width: N, height: N }); return c; };
  const cColor = crear('capa-color');
  const cLineas = crear('capa-lineas');
  const gc = cColor.getContext('2d', { willReadFrequently: true });
  const gl = cLineas.getContext('2d', { willReadFrequently: true });
  let barrera = new Uint8Array(N * N);
  let nivelDetalle = 1;

  function pintarBlancoDentro() {
    const im = gc.createImageData(N, N);
    for (let i = 0; i < N * N; i++) if (dentro[i]) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = 255; }
    gc.putImageData(im, 0, 0);
  }

  function hacerLineas() {
    const b = engordar(bordes(blanco, N, N, DETALLES[nivelDetalle], mascara, 3), N, N, 1);
    const im = gl.createImageData(N, N);
    barrera = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) {
      if (b[i] && dentro[i]) { im.data[i * 4 + 3] = 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 40; barrera[i] = 1; }
      if (!dentro[i]) barrera[i] = 1;
    }
    gl.putImageData(im, 0, 0);
  }

  // 3. Herramientas
  const deshacer = [];
  const guardarPaso = () => { deshacer.push(gc.getImageData(0, 0, N, N)); if (deshacer.length > 12) deshacer.shift(); };
  let color = PALETA_LIBRE[0][1];
  let grosor = GROSORES[1];
  let modo = 'lapiz'; // lapiz | bote | goma
  const aHoja = (ev) => {
    const r = cLineas.getBoundingClientRect();
    return [((ev.clientX - r.left) / r.width) * N, ((ev.clientY - r.top) / r.height) * N];
  };

  function bote(x, y) {
    const zona = rellenar(barrera, N, N, Math.round(x), Math.round(y));
    const centro = engordar(zona, N, N, 2, dentro); // se pasa un poco por debajo de las líneas, sin blanco
    const im = gc.getImageData(0, 0, N, N);
    const [r, g, bl] = [parseInt(color.slice(1, 3), 16), parseInt(color.slice(3, 5), 16), parseInt(color.slice(5, 7), 16)];
    let n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!centro[i]) continue;
      im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = bl; im.data[i * 4 + 3] = 255;
      n++;
    }
    if (n) { guardarPaso(); gc.putImageData(im, 0, 0); sonar('toque'); }
  }

  let trazo = null;
  // Zoom para pintar zonas pequeñas: el «mundo» (los dos lienzos) se amplía dentro del visor y se mueve con la herramienta ✋.
  const mundo = el('div.mundo-colorear', cColor, cLineas);
  const overlay = el('div.capas-colorear', mundo);
  let zoom = 1;
  let desp = [0, 0];
  function aplicarZoom(nuevo = zoom) {
    const [vw, vh] = [overlay.clientWidth, overlay.clientHeight];
    const f = nuevo / zoom;
    // El zoom se hace hacia el centro de lo que se ve; el desplazamiento no deja salir el dibujo del visor.
    const x = Math.min(0, Math.max(vw * (1 - nuevo), (desp[0] - vw / 2) * f + vw / 2));
    const y = Math.min(0, Math.max(vh * (1 - nuevo), (desp[1] - vh / 2) * f + vh / 2));
    zoom = nuevo;
    desp = nuevo === 1 ? [0, 0] : [x, y];
    mundo.style.transform = `translate(${desp[0]}px, ${desp[1]}px) scale(${zoom})`;
    overlay.classList.toggle('con-zoom', zoom > 1);
  }
  let mano = null; // arrastre con la herramienta ✋
  overlay.style.touchAction = 'none';
  overlay.addEventListener('pointerdown', (ev) => {
    if (esPalma(ev) || (ev.pointerType === 'mouse' && ev.button !== 0) || trazo) return;
    ev.preventDefault();
    if (modo === 'mano') {
      overlay.setPointerCapture(ev.pointerId);
      mano = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
      return;
    }
    const [x, y] = aHoja(ev);
    if (modo === 'bote') return bote(x, y);
    overlay.setPointerCapture(ev.pointerId);
    guardarPaso();
    trazo = { id: ev.pointerId, ultimo: [x, y] };
    punto(x, y, presion(ev));
  });
  overlay.addEventListener('pointermove', (ev) => {
    if (mano && ev.pointerId === mano.id) {
      desp = [desp[0] + ev.clientX - mano.x, desp[1] + ev.clientY - mano.y];
      [mano.x, mano.y] = [ev.clientX, ev.clientY];
      aplicarZoom(zoom);
      return;
    }
    if (!trazo || ev.pointerId !== trazo.id) return;
    for (const e of ev.getCoalescedEvents?.() || [ev]) {
      const [x, y] = aHoja(e);
      segmento(trazo.ultimo, [x, y], presion(e));
      trazo.ultimo = [x, y];
    }
  });
  const soltar = (ev) => {
    if (mano && ev.pointerId === mano.id) mano = null;
    if (trazo && ev.pointerId === trazo.id) trazo = null;
  };
  overlay.addEventListener('pointerup', soltar);
  overlay.addEventListener('pointercancel', soltar);

  // El lápiz solo pinta dentro del personaje (source-atop sobre la capa que ya es blanca ahí).
  function configurar(p) {
    gc.globalCompositeOperation = 'source-atop';
    gc.strokeStyle = gc.fillStyle = modo === 'goma' ? '#ffffff' : color;
    gc.lineWidth = grosor * (0.7 + p * 0.6);
    gc.lineCap = gc.lineJoin = 'round';
  }
  function punto(x, y, p) { configurar(p); gc.beginPath(); gc.arc(x, y, gc.lineWidth / 2, 0, Math.PI * 2); gc.fill(); }
  function segmento(a, b, p) { configurar(p); gc.beginPath(); gc.moveTo(...a); gc.lineTo(...b); gc.stroke(); }

  // 4. Interfaz
  const herramientas = new Map();
  const marcar = (id) => herramientas.forEach((b, k2) => b.classList.toggle('elegido', k2 === id));
  const herr = (id, icono, etiqueta, accion) => {
    const b = boton(icono, () => { sonar('toque'); accion(); }, { clase: `herramienta${id === modo ? ' elegido' : ''}`, etiqueta });
    herramientas.set(id, b);
    return b;
  };
  const grosoresBtn = GROSORES.map((g, i) => {
    const b = boton(el('span.punto-grosor', { style: { width: `${10 + i * 10}px`, height: `${10 + i * 10}px` } }), () => {
      grosor = g;
      grosoresBtn.forEach((x) => x.classList.toggle('elegido', x === b));
    }, { clase: `herramienta${g === grosor ? ' elegido' : ''}`, etiqueta: ['Fino', 'Mediano', 'Gordo'][i] });
    return b;
  });
  const paleta = el('div.paleta.paleta-pintar', ...PALETA_LIBRE.filter(([n]) => n !== 'blanco').map(([nombre, c], i) => {
    const b = boton(el('span.gota', { style: { background: c } }), () => {
      color = c;
      if (modo === 'goma') { modo = 'lapiz'; marcar('lapiz'); }
      paleta.querySelectorAll('.elegido').forEach((x) => x.classList.remove('elegido'));
      b.classList.add('elegido');
      decir(nombre);
    }, { clase: `color-paleta${i === 0 ? ' elegido' : ''}`, etiqueta: nombre });
    b.dataset.color = nombre;
    return b;
  }));
  const barra = el('div.herramientas-lamina',
    herr('lapiz', '✏️', 'Lápiz', () => { modo = 'lapiz'; marcar('lapiz'); }),
    herr('bote', '🪣', 'Bote de pintura', () => { modo = 'bote'; marcar('bote'); }),
    herr('goma', '🧽', 'Goma', () => { modo = 'goma'; marcar('goma'); }),
    boton('🔍', () => { if (zoom < 4) { sonar('toque'); aplicarZoom(zoom + 1); } }, { clase: 'herramienta', etiqueta: 'Acercar' }),
    boton('🔎', () => { if (zoom > 1) { sonar('toque'); aplicarZoom(zoom - 1); } }, { clase: 'herramienta', etiqueta: 'Alejar' }),
    herr('mano', '✋', 'Mover el dibujo', () => { modo = 'mano'; marcar('mano'); }),
    ...grosoresBtn,
    boton('➖', () => { if (nivelDetalle > 0) { nivelDetalle--; hacerLineas(); sonar('toque'); } }, { clase: 'herramienta', etiqueta: 'Menos líneas' }),
    boton('➕', () => { if (nivelDetalle < DETALLES.length - 1) { nivelDetalle++; hacerLineas(); sonar('toque'); } }, { clase: 'herramienta', etiqueta: 'Más líneas' }),
    boton('↩️', () => { const u = deshacer.pop(); if (u) { gc.globalCompositeOperation = 'source-over'; gc.putImageData(u, 0, 0); sonar('toque'); } }, { clase: 'herramienta', etiqueta: 'Deshacer' }));

  const guardarBtn = boton('💾', async () => {
    sonar('acierto');
    const sal = document.createElement('canvas');
    sal.width = N; sal.height = N;
    const g = sal.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, N, N);
    g.drawImage(cColor, 0, 0); g.drawImage(cLineas, 0, 0);
    if (hayEfectos()) confeti(overlay, { cantidad: 22 });
    await guardar(await aBlob(sal));
    await decir(comun.pintarGuardado);
  }, { clase: 'redondo verde', etiqueta: 'Guardar en mi álbum' });

  raiz.replaceChildren(el('div.pantalla.colorear-personaje',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }), barra, guardarBtn),
    el('main.cuerpo-colorear-personaje',
      el('div.referencia-personaje', el('img', { src: url, alt: '', draggable: 'false' })),
      el('div.zona-personaje', overlay)),
    paleta));
  pintarBlancoDentro();
  hacerLineas();
  animar(overlay, 'salta');
}
