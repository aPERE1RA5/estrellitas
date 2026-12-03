// Tres en raya con fichas de personajes: dos jugadores (o contra la tablet). Si nadie hace raya, es empate.
import { el, boton, esperar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { ganadorTres, jugadaTres, libresDe } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, pensar, dibujoFicha } from './comun.js';
import { confeti } from '../efectos.js';

export default {
  id: 'tres',
  reglas: [
    "Por turnos se pone una ficha en una casilla libre del tablero de 3 × 3.",
    "Gana quien consigue tres fichas suyas seguidas: en fila, en columna o en diagonal.",
    "Si se llena el tablero sin ganar nadie, es empate y todos aplauden.",
  ],
  nombre: 'Tres en raya',
  icono: '⭕',
  min: 2,
  max: 2,
  maquina: true,

  async jugar(raiz, { jugadores, nivel, comun, volver, terminar, azar = Math.random }) {
    const marcador = crearMarcador(jugadores);
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-tres', marcador, volver });
    const t = Array(9).fill(null);
    let turno = 0;
    let esperando = null; // resolver de la jugada de una persona
    const casillas = t.map((_, i) => {
      const b = boton('', () => {
        if (t[i] != null || !esperando || jugadores[turno].maquina) return;
        const r = esperando;
        esperando = null;
        r(i);
      }, { clase: 'casilla-tres', etiqueta: `Casilla ${i + 1}` });
      b.dataset.casilla = i;
      return b;
    });
    zona.append(el('div.tablero-tres', ...casillas));
    await decir(comun.tresIntro);

    while (vivo()) {
      await anunciarTurno(marcador, jugadores, turno, comun);
      let i;
      if (jugadores[turno].maquina) {
        await pensar(marcador, turno);
        i = jugadaTres(t, turno, 1 - turno, nivel, azar);
      } else {
        zona.classList.add('esperando');
        i = await new Promise((r) => { esperando = r; });
        zona.classList.remove('esperando');
      }
      if (!vivo()) return;
      t[i] = turno;
      casillas[i].replaceChildren(dibujoFicha(jugadores[turno].ficha, 'entra'));
      casillas[i].style.setProperty('--color', jugadores[turno].color);
      casillas[i].classList.add('ocupada');
      casillas[i].dataset.jugador = turno;
      sonar('toque');
      const g = ganadorTres(t);
      if (g || !libresDe(t).length) {
        if (g) {
          g.linea.forEach((k) => casillas[k].classList.add('raya'));
          sonar('acierto');
          confeti(casillas[g.linea[1]], { cantidad: 18 });
        }
        await esperar(1400);
        if (vivo()) terminar({ ganadores: g ? [g.jugador] : [] });
        return;
      }
      turno = 1 - turno;
    }
  },
};
