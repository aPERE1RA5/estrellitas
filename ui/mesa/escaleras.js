// Escaleras y toboganes (como la oca): se tira el dado, la ficha avanza contando las casillas en voz alta;
// las escaleras suben y los toboganes bajan (¡wiii!). Gana quien llega antes al castillo. De 2 a 4 jugadores.
import { el, esperar, svg } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { NUMEROS } from '../../core/numeros.js';
import { ESCALERAS, posCasilla, moverEscaleras, siguienteTurno } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, crearDado, dibujoFicha } from './comun.js';
import { confeti } from '../efectos.js';

const nombreNumero = (n) => NUMEROS[n - 1] || String(n);
const decirCorto = (texto, ms = 650) => Promise.race([decir(texto), esperar(ms)]);

export default {
  id: 'escaleras',
  reglas: [
    "Todos empiezan fuera del tablero. En tu turno toca el dado y avanza esas casillas.",
    "Si caes al pie de una escalera 🪜, ¡subes!",
    "Si caes en lo alto de un tobogán, ¡resbalas hacia abajo!",
    "Gana quien llega primero a la última casilla.",
  ],
  nombre: 'Escaleras y toboganes',
  icono: '🪜',
  min: 2,
  max: 4,
  maquina: true,

  async jugar(raiz, { jugadores, comun, volver, terminar, azar = Math.random }) {
    const { casillas, cols, saltos } = ESCALERAS;
    const filas = casillas / cols;
    const marcador = crearMarcador(jugadores);
    const dado = crearDado();
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-escaleras', marcador, volver, extra: null });

    // Centro de una casilla en % del tablero (0 = la salida, debajo de la casilla 1).
    const centro = (n) => {
      if (n <= 0) return [100 / cols / 2, 100 + 6];
      const { fila, col } = posCasilla(n, cols);
      return [((col + 0.5) * 100) / cols, ((filas - 1 - fila + 0.5) * 100) / filas];
    };

    const tablero = el('div.tablero-escaleras', { style: { '--cols': cols, '--filas': filas } });
    for (let n = 1; n <= casillas; n++) {
      const { fila, col } = posCasilla(n, cols);
      const casilla = el('div.casilla-escaleras', { style: { gridColumn: col + 1, gridRow: filas - fila } },
        el('span.numero-casilla', String(n)), n === casillas ? el('span.meta-castillo', '🏰') : null);
      casilla.classList.toggle('par', (fila + col) % 2 === 0);
      casilla.dataset.casilla = n;
      tablero.append(casilla);
    }
    // Escaleras (marrones, con peldaños) y toboganes (de colores) encima de las casillas.
    const capa = svg('svg', { class: 'capa-saltos', viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    for (const [de, a] of Object.entries(saltos).map(([x, y]) => [Number(x), y])) {
      const [x1, y1] = centro(de);
      const [x2, y2] = centro(a);
      if (a > de) {
        const largo = Math.hypot(x2 - x1, y2 - y1);
        const [nx, ny] = [-(y2 - y1) / largo * 2.2, (x2 - x1) / largo * 2.2];
        const g = svg('g', { class: 'escalera' },
          svg('line', { x1: x1 + nx, y1: y1 + ny, x2: x2 + nx, y2: y2 + ny }),
          svg('line', { x1: x1 - nx, y1: y1 - ny, x2: x2 - nx, y2: y2 - ny }));
        const peldanos = Math.max(3, Math.round(largo / 5));
        for (let k = 1; k < peldanos; k++) {
          const t = k / peldanos;
          const [px, py] = [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
          g.append(svg('line', { class: 'peldano', x1: px + nx, y1: py + ny, x2: px - nx, y2: py - ny }));
        }
        capa.append(g);
      } else {
        const mx = (x1 + x2) / 2 + (x1 < x2 ? 8 : -8);
        const my = (y1 + y2) / 2;
        const d = `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
        capa.append(svg('path', { class: 'tobogan-borde', d }), svg('path', { class: 'tobogan', d }));
      }
    }
    tablero.append(capa);
    const fichas = jugadores.map((j, i) => {
      const f = el('div.ficha-tablero', { style: { '--color': j.color } }, dibujoFicha(j.ficha));
      f.dataset.jugador = i;
      tablero.append(f);
      return f;
    });
    const posiciones = jugadores.map(() => 0);
    const colocar = (i) => {
      const [x, y] = centro(posiciones[i]);
      // Si hay varias fichas en la misma casilla, se separan un poco.
      const juntas = posiciones.map((p, k) => (p === posiciones[i] ? k : -1)).filter((k) => k >= 0);
      const desvio = (juntas.indexOf(i) - (juntas.length - 1) / 2) * (posiciones[i] === 0 ? 9 : 3.2);
      fichas[i].style.left = `${x + desvio}%`;
      fichas[i].style.top = `${y + (juntas.length > 1 ? desvio * 0.4 : 0)}%`;
    };
    jugadores.forEach((_, i) => colocar(i));
    zona.append(el('div.marco-escaleras', tablero), el('div.lado-dado', dado.nodo));
    await decir(comun.escalerasIntro);

    let turno = 0;
    while (vivo()) {
      await anunciarTurno(marcador, jugadores, turno, comun);
      if (!vivo()) return;
      const n = await dado.tirar(azar, { maquina: jugadores[turno].maquina });
      if (!vivo()) return;
      await decirCorto(nombreNumero(n), 900);
      const mov = moverEscaleras(posiciones[turno], n);
      for (const [k, c] of mov.camino.entries()) {
        posiciones[turno] = c;
        colocar(turno);
        sonar('toque');
        await decirCorto(nombreNumero(k + 1), 600);
        if (!vivo()) return;
      }
      jugadores.forEach((_, i) => colocar(i));
      if (mov.salto != null) {
        const sube = mov.salto > mov.camino.at(-1);
        sonar(sube ? 'estrella' : 'pop');
        fichas[turno].classList.add(sube ? 'subiendo' : 'resbalando');
        await esperar(300);
        posiciones[turno] = mov.salto;
        jugadores.forEach((_, i) => colocar(i));
        await decir(sube ? comun.escalerasEscalera : comun.escalerasTobogan);
        fichas[turno].classList.remove('subiendo', 'resbalando');
      }
      if (mov.gana) {
        confeti(fichas[turno], { cantidad: 20 });
        await esperar(900);
        if (vivo()) terminar({ ganadores: [turno] });
        return;
      }
      turno = siguienteTurno(turno, jugadores.length);
    }
  },
};
