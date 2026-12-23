// «Jugamos en familia»: juegos de mesa para 2 a 4 jugadores (personas o la tablet), en la misma tablet.
// Son juego libre, como el taller: sin estrellas, sin progreso, sin límite de tiempo (no cuentan en el tiempo diario,
// porque se juegan con un adulto) y nadie pierde nada: al final todos celebran.
import { el, boton, esClaro } from '../dom.js';
import { cargarEstilos } from '../estilos.js';
import { decir, callar } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { crearVisual } from '../visual.js';
import { urlIcono } from '../../core/imagenes.js';
import { elegirJugadores, finPartida, iconoJuego } from './comun.js';
import escaleras from './escaleras.js';
import oca from './oca.js';
import memoria from './memoria.js';
import tres from './tres.js';
import cuatro from './cuatro.js';
import domino from './domino.js';
import bingo from './bingo.js';
import adivina from './adivina.js';
import carrera from './carrera.js';
import puzle from './puzle.js';
import flota from './flota.js';
import topo from './topo.js';
import fruta from './fruta.js';
import parchis from './parchis.js';
import diferencias from './diferencias.js';

export const JUEGOS_MESA = [escaleras, oca, memoria, tres, cuatro, domino, bingo, adivina, carrera, puzle, flota, topo, fruta, parchis, diferencias];
/** El menú va por grupos (pestañas con icono y voz): pocas baldosas grandes en vez de quince pequeñas. Todo juego está en uno (hay prueba). */
export const GRUPOS_MESA = [
  { id: 'tableros', icono: '🎲', nombre: 'Juegos de tablero', juegos: ['parchis', 'oca', 'escaleras'] },
  { id: 'cartas', icono: '🃏', nombre: 'Cartas y fichas', juegos: ['memoria-turnos', 'domino', 'bingo', 'adivina'] },
  { id: 'pensar', icono: '🧩', nombre: 'Juegos de pensar', juegos: ['tres', 'cuatro', 'flota', 'diferencias', 'puzle'] },
  { id: 'rapidos', icono: '🚀', nombre: 'Juegos rápidos', juegos: ['topo', 'fruta', 'carrera'] },
  { id: 'aventuras', icono: '🏰', nombre: 'Aventuras', juegos: ['reino', 'cuentos'] },
];
/** Lo que se abre desde este menú y tiene su propia pantalla (sin elegir jugadores): `abrir[<id>]` lo da app.js. `isla`: su dibujo de la familia. */
export const AVENTURAS_MESA = { reino: { nombre: 'El Reino', etiqueta: 'El Reino de las Estrellas Perdidas', icono: '🏰', isla: 'isla-reino', color: '#cdb9ff' },
  cuentos: { nombre: 'Caperucita', etiqueta: 'El cuento de Caperucita Roja', icono: '📖', imagen: 'cuentos/caperucita/isla.webp', color: '#c5e8b7' } };
let grupoActual = GRUPOS_MESA[0]; // al volver de un juego, el menú sigue en su grupo
const COLORES = ['#ffb74d', '#7e8bff', '#f48fb1', '#e57373', '#4db6ac', '#ba68c8', '#4fc3f7', '#aed581', '#9575cd', '#ffd54f', '#64b5f6', '#a1c181', '#ff8a80', '#ffb3c6', '#80cbc4'];

/** Jugadores que admite cada juego, como texto corto para la baldosa (👤 2-4). */
const quienes = (j) => (j.min === j.max ? `${j.min}` : `${j.min}-${j.max}`);

/** Descarga los estilos de los juegos de mesa la primera vez (no pesan en el arranque). */
export function cargarEstilosMesa() {
  // mesa.css (24 KB) y juegos.css (la memoria por turnos usa las cartas de la memoria) solo se descargan al abrir «Jugamos en familia».
  return Promise.all([cargarEstilos('mesa'), cargarEstilos('juegos')]);
}

/** agotado(): ¿se ha acabado el tiempo (si la familia lo limita)? La partida empezada se acaba siempre; otra, ya no. */
export function pantallaMesa(raiz, { comun, avatar, volver, abrir = {}, agotado = () => false }) {
  const menu = () => (agotado() ? volver() : pantallaMesa(raiz, { comun, avatar, volver, abrir, agotado }));
  const preparar = (juego) => elegirJugadores(raiz, {
    juego, avatar, comun, volver: menu,
    empezar: (eleccion) => partida(juego, eleccion),
  });
  const partida = (juego, eleccion) => {
    callar();
    juego.jugar(raiz, {
      ...eleccion,
      comun,
      volver: () => { callar(); preparar(juego); },
      terminar: ({ ganadores = [], equipo = false, frase } = {}) => finPartida(raiz, {
        jugadores: eleccion.jugadores, ganadores, equipo, comun, frase,
        otraVez: () => (agotado() ? volver() : partida(juego, eleccion)),
        menu,
        inicio: () => { callar(); volver(); },
      }),
    }).catch((e) => console.error(e));
  };

  const baldosas = el('main.baldosas');
  const pestanas = el('nav.grupos-mesa');
  const pintar = () => {
    pestanas.replaceChildren(...GRUPOS_MESA.map((g) => {
      const b = boton(crearVisual({ tipo: 'emoji', valor: g.icono }), () => { sonar('toque'); grupoActual = g; pintar(); decir(g.nombre); },
        { clase: `grupo-mesa${g === grupoActual ? ' activa' : ''}`, etiqueta: g.nombre });
      b.setAttribute('aria-pressed', g === grupoActual);
      b.dataset.juegos = g.juegos.join(' '); // lo usa la prueba automática
      return b;
    }));
    baldosas.dataset.cuantas = grupoActual.juegos.length;
    baldosas.replaceChildren(...grupoActual.juegos.map((id, i) => {
      const a = AVENTURAS_MESA[id];
      if (a) {
        const src = a.imagen || urlIcono(a.isla);
        const dibujo = src ? el('span.icono-mesa.icono-imagen', el('img', { src, alt: '', draggable: 'false' })) : el('span.icono-mesa', a.icono);
        const b = boton([dibujo, el('span.rotulo-juego', el('b', a.nombre))], () => { sonar('toque'); abrir[id]?.(); },
          { clase: `baldosa con-rotulo aventura-mesa${esClaro(a.color) ? ' claro' : ''}`, etiqueta: a.etiqueta });
        b.style.setProperty('--color', a.color);
        b.style.setProperty('--i', i);
        b.dataset.juegoMesa = id;
        return b;
      }
      const n = JUEGOS_MESA.findIndex((x) => x.id === id);
      const j = JUEGOS_MESA[n];
      const color = COLORES[n % COLORES.length];
      const b = boton([iconoJuego(j), el('span.rotulo-juego', el('b', j.nombre), el('small', `👤 ${quienes(j)}${j.maquina ? ' · 🤖' : ''}`))],
        () => { sonar('toque'); preparar(j); }, { clase: `baldosa con-rotulo${esClaro(color) ? ' claro' : ''}`, etiqueta: j.nombre });
      b.style.setProperty('--color', color);
      b.style.setProperty('--i', i);
      b.dataset.juegoMesa = j.id;
      return b;
    }));
  };
  pintar();
  raiz.replaceChildren(el('div.pantalla.en-familia.mesa-menu',
    el('header.barra', boton('🏠', () => { callar(); volver(); }, { clase: 'redondo', etiqueta: 'Inicio' }), pestanas),
    baldosas));
  decir(comun.mesaIntro);
}
