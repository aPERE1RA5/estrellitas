// «Jugamos en familia»: juegos de mesa para 2 a 4 jugadores (personas o la tablet), en la misma tablet.
// Son juego libre, como el taller: sin estrellas, sin progreso, sin límite de tiempo (no cuentan en el tiempo diario,
// porque se juegan con un adulto) y nadie pierde nada: al final todos celebran.
import { el, boton } from '../dom.js';
import { decir, callar } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { elegirJugadores, finPartida, iconoJuego } from './comun.js';
import escaleras from './escaleras.js';
import oca from './oca.js';
import memoria from './memoria.js';
import tres from './tres.js';
import cuatro from './cuatro.js';
import domino from './domino.js';
import bingo from './bingo.js';
import adivina from './adivina.js';
import dibuja from './dibuja.js';
import carrera from './carrera.js';
import puzle from './puzle.js';

export const JUEGOS_MESA = [escaleras, oca, memoria, tres, cuatro, domino, bingo, adivina, dibuja, carrera, puzle];
const COLORES = ['#ffb74d', '#7e8bff', '#f48fb1', '#e57373', '#4db6ac', '#ba68c8', '#4fc3f7', '#aed581', '#9575cd', '#ffd54f'];

/** Jugadores que admite cada juego, como texto corto para la baldosa (👤 2-4). */
const quienes = (j) => (j.min === j.max ? `${j.min}` : `${j.min}-${j.max}`);

/** Descarga los estilos de los juegos de mesa la primera vez (no pesan en el arranque). */
export function cargarEstilosMesa() {
  const existente = document.querySelector('link[data-mesa]');
  if (existente?.sheet) return Promise.resolve();
  return new Promise((resolver) => {
    const enlace = existente || Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('../../styles/mesa.css', import.meta.url).href });
    enlace.dataset.mesa = '1';
    enlace.addEventListener('load', resolver, { once: true });
    enlace.addEventListener('error', resolver, { once: true }); // sin estilos se ve peor, pero se puede jugar
    if (!existente) document.head.append(enlace);
  });
}

export function pantallaMesa(raiz, { comun, avatar, volver }) {
  const menu = () => pantallaMesa(raiz, { comun, avatar, volver });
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
      terminar: ({ ganadores = [], equipo = false } = {}) => finPartida(raiz, {
        jugadores: eleccion.jugadores, ganadores, equipo, comun,
        otraVez: () => partida(juego, eleccion),
        menu,
        inicio: () => { callar(); volver(); },
      }),
    }).catch((e) => console.error(e));
  };

  raiz.replaceChildren(el('div.pantalla.en-familia.mesa-menu',
    el('header.barra', boton('🏠', () => { callar(); volver(); }, { clase: 'redondo', etiqueta: 'Inicio' }),
      el('h1.titulo-mesa', '🎲 👪')),
    el('main.baldosas', ...JUEGOS_MESA.map((j, i) => {
      const b = boton([iconoJuego(j), el('span.rotulo-juego', el('b', j.nombre), el('small', `👤 ${quienes(j)}${j.maquina ? ' · 🤖' : ''}`))],
        () => { sonar('toque'); preparar(j); }, { clase: 'baldosa con-rotulo', etiqueta: j.nombre });
      b.style.setProperty('--color', COLORES[i % COLORES.length]);
      b.style.setProperty('--i', i);
      b.dataset.juegoMesa = j.id;
      return b;
    }))));
  decir(comun.mesaIntro);
}
