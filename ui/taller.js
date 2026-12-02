// El taller (al final del camino del mapa): pintar libre, colorear láminas y construir con bloques, sin
// preguntas ni estrellas: es juego libre. Lo que pinta se puede guardar en su álbum («Mis cuadros»).
import { el, boton } from './dom.js';
import { decir } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';
import { nuevoCuadro, favoritos } from '../core/imagenes.js';
import { coleccion, pegatinaPorId } from '../core/coleccion.js';
import { pantallaPintar } from './pintar.js';
import { LAMINAS } from './laminas.js';
import { crearLamina, crearPaleta, PALETA_LIBRE, svgAImagen } from './colorear.js';
import { crearObra, crearPieza, columnaBajo, FORMAS_BLOQUE } from './bloques.js';
import { confeti, hayEfectos } from './efectos.js';

export function pantallaTaller(raiz, { comun, volver, alGuardar }) {
  const menu = () => pantallaTaller(raiz, { comun, volver, alGuardar });
  const guardar = async (blob) => {
    await nuevoCuadro(blob);
  };

  const COLORES = { 'taller-pintar': '#f48fb1', 'taller-colorear': '#ffb74d', 'taller-construir': '#4fc3f7', 'taller-cuadros': '#aed581' };
  const opcion = (icono, etiqueta, accion, clase) => {
    const b = boton(icono, () => { sonar('toque'); accion(); }, { clase: `baldosa ${clase}`, etiqueta });
    b.style.setProperty('--color', COLORES[clase]);
    return b;
  };
  raiz.replaceChildren(el('div.pantalla.taller',
    el('header.barra', boton('🏠', volver, { clase: 'redondo', etiqueta: 'Inicio' })),
    el('main.baldosas',
      opcion('🖌️', 'Pintar', async () => {
        const sellos = (await coleccion()).pegatinas.map((id) => pegatinaPorId(id)?.emoji).filter(Boolean);
        pantallaPintar(raiz, { comun, decir, sonar, volver: menu, guardar, sellos: ['⭐', '💖', ...sellos.slice(-8), ...favoritos().slice(-8)] });
      }, 'taller-pintar'),
      opcion('🖍️', 'Colorear', () => elegirLamina(raiz, { comun, volver: menu, guardar }), 'taller-colorear'),
      opcion('🧱', 'Construir', () => construirLibre(raiz, { volver: menu }), 'taller-construir'),
      opcion('🖼️', 'Mis cuadros', () => alGuardar(), 'taller-cuadros'))));
  decir(comun.tallerIntro);
}

function elegirLamina(raiz, { comun, volver, guardar }) {
  raiz.replaceChildren(el('div.pantalla.taller',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' })),
    el('main.baldosas', ...LAMINAS.map((l) => {
      const b = boton(l.icono, () => colorearLibre(raiz, { comun, lamina: l, volver: () => elegirLamina(raiz, { comun, volver, guardar }), guardar }),
        { clase: 'baldosa', etiqueta: l.id });
      b.style.setProperty('--color', '#b39ddb');
      b.dataset.lamina = l.id;
      return b;
    }))));
}

function colorearLibre(raiz, { comun, lamina, volver, guardar }) {
  let color = null;
  const { lienzo, pintar } = crearLamina(lamina, {
    alTocar: (parte) => {
      if (!color) { decir(comun.colorearElige); return; }
      pintar(parte.id, color.color);
      sonar('toque');
    },
  });
  const paleta = crearPaleta(PALETA_LIBRE.map(([nombre, c]) => ({ id: nombre, color: c, nombre })), (c) => {
    color = c;
    decir(c.nombre);
  });
  raiz.replaceChildren(el('div.pantalla.colorear-libre',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }),
      boton('💾', async () => {
        sonar('acierto');
        if (hayEfectos()) confeti(lienzo, { cantidad: 22 });
        await guardar(await svgAImagen(lienzo));
        decir(comun.pintarGuardado);
      }, { clase: 'redondo verde', etiqueta: 'Guardar en mi álbum' })),
    el('main.juego-colorear', el('div.zona-trazo', lienzo), paleta.nodo)));
}

function construirLibre(raiz, { volver }) {
  let forma = 'cubo';
  const obra = crearObra({
    columnas: 5,
    alto: 8,
    alTocarBloque: (b, i) => {
      if (b !== obra.columnas[i].lastElementChild) return;
      b.remove();
      sonar('toque');
    },
  });
  const colores = PALETA_LIBRE.filter(([n]) => !['blanco', 'negro', 'gris'].includes(n)).slice(0, 8);
  const poner = (tipo, i) => {
    if (obra.columnas[i].childElementCount >= 8) return;
    obra.ponerBloque(i, tipo).classList.add('cae');
    sonar('toque');
  };
  const soltar = (tipo, ev, { movido }) => {
    if (!movido) {
      // Un toque: a la columna más baja (así también se puede construir sin arrastrar).
      const alturas = obra.alturas();
      return poner(tipo, alturas.indexOf(Math.min(...alturas)));
    }
    const i = columnaBajo(ev, obra.columnas, 10);
    if (i >= 0) poner(tipo, i);
  };
  const bandeja = el('div.bandeja-bloques');
  const pintarBandeja = () => bandeja.replaceChildren(...colores.map(([nombre, color]) => crearPieza({ id: nombre, color, forma }, soltar)));
  const formas = el('div.formas-bloque', ...FORMAS_BLOQUE.map((f) => {
    const b = boton(el('span.forma-muestra', crearPieza({ color: '#b0bec5', forma: f }, () => {}).firstChild), () => {
      forma = f;
      formas.querySelectorAll('.elegido').forEach((x) => x.classList.remove('elegido'));
      b.classList.add('elegido');
      pintarBandeja();
    }, { clase: `herramienta${f === forma ? ' elegido' : ''}`, etiqueta: f });
    return b;
  }));
  pintarBandeja();
  raiz.replaceChildren(el('div.pantalla.construir-libre',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }), formas),
    el('main.juego-construir.libre', el('div.zona-obra', obra.nodo), el('div.pie-construir', bandeja))));
}
