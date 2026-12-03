// Cuatro en línea: se toca una columna y la ficha cae hasta abajo. Gana quien junta cuatro en fila, en columna o cruzadas.
import { el, esperar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { CUATRO, soltarCuatro, ganadorCuatro, jugadaCuatro, columnasLibres } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, pensar, dibujoFicha } from './comun.js';
import { confeti } from '../efectos.js';

export default {
  id: 'cuatro',
  reglas: [
    "Por turnos se suelta una ficha por la parte de arriba de una columna y cae hasta abajo.",
    "Gana quien junta cuatro fichas suyas seguidas: en fila, en columna o en diagonal.",
    "Si el tablero se llena sin ganar nadie, es empate y todos aplauden.",
  ],
  nombre: 'Cuatro en línea',
  icono: '🔴',
  min: 2,
  max: 2,
  maquina: true,

  async jugar(raiz, { jugadores, nivel, comun, volver, terminar, azar = Math.random }) {
    const { cols, filas } = CUATRO;
    const marcador = crearMarcador(jugadores);
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-cuatro', marcador, volver });
    let t = Array(cols * filas).fill(null);
    let turno = 0;
    let esperando = null;
    const huecos = [];
    const columnas = Array.from({ length: cols }, (_, c) => {
      const col = el('button.columna-cuatro', { type: 'button', 'aria-label': `Columna ${c + 1}` },
        ...Array.from({ length: filas }, (_, f) => {
          const h = el('span.hueco-cuatro');
          huecos[f * cols + c] = h;
          return h;
        }));
      col.dataset.columna = c;
      col.addEventListener('click', () => {
        if (!esperando || jugadores[turno].maquina || t[c] != null) return;
        const r = esperando;
        esperando = null;
        r(c);
      });
      return col;
    });
    zona.append(el('div.tablero-cuatro', { style: { '--cols': cols, '--filas': filas } }, ...columnas));
    await decir(comun.cuatroIntro);

    while (vivo()) {
      await anunciarTurno(marcador, jugadores, turno, comun);
      let c;
      if (jugadores[turno].maquina) {
        await pensar(marcador, turno);
        c = jugadaCuatro(t, turno, 1 - turno, nivel, azar);
      } else {
        zona.classList.add('esperando');
        c = await new Promise((r) => { esperando = r; });
        zona.classList.remove('esperando');
      }
      if (!vivo()) return;
      const r = soltarCuatro(t, c, turno);
      t = r.tablero;
      const h = huecos[r.fila * cols + c];
      const ficha = el('span.ficha-cuatro', { style: { '--color': jugadores[turno].color, '--caida': r.fila + 1 } }, dibujoFicha(jugadores[turno].ficha));
      h.replaceChildren(ficha);
      h.dataset.jugador = turno;
      sonar('pop');
      await esperar(350);
      const g = ganadorCuatro(t);
      if (g || !columnasLibres(t).length) {
        if (g) {
          g.linea.forEach((k) => huecos[k].classList.add('raya'));
          sonar('acierto');
          confeti(huecos[g.linea[1]], { cantidad: 18 });
        }
        await esperar(1600);
        if (vivo()) terminar({ ganadores: g ? [g.jugador] : [] });
        return;
      }
      turno = 1 - turno;
    }
  },
};
