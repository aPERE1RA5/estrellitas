// Mini parchís: anillo de 24 casillas, una o dos fichas por jugador y partidas de 5 a 8 minutos. Se sale de casa con cualquier número y
// se llega sin número exacto. ⭐ tira otra vez, 🌉 salta tres, 🏠 casa segura. La ficha comida rebota solo hasta su última casa segura.
import { el, esperar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { NUMEROS } from '../../core/numeros.js';
import { siguienteTurno } from '../../core/mesa.js';
import { PARCHIS, ladosParchis, casillaAnillo, tipoParchis, movibles, moverParchis, jugadaParchis } from '../../core/parchis.js';
import { crearMarcador, pantallaJuego, anunciarTurno, crearDado, dibujoFicha } from './comun.js';
import { confeti, mover } from '../efectos.js';

const decirCorto = (texto, ms) => Promise.race([decir(texto), esperar(ms)]);
const ICONOS = { segura: '🏠', estrella: '⭐', puente: '🌉' };
const LADO = 7; // el tablero es de 7 × 7: el anillo es el borde
const posAnillo = (i) => (i < 6 ? [0, i] : i < 12 ? [i - 6, 6] : i < 18 ? [6, 18 - i] : [24 - i, 0]); // [fila, columna]
const CASA = [[1, 5], [5, 5], [5, 1], [1, 1]]; // por lado: junto a su salida
const META = [[1, 3], [3, 5], [5, 3], [3, 1]]; // por lado: el centro de su meta (ocupa tres casillas)

const TABLERO_SVG = `<svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="18" fill="#fff" stroke="#d6cdf5" stroke-width="4"/>
  <circle cx="28" cy="28" r="15" fill="#ff7eb6"/><circle cx="72" cy="28" r="15" fill="#42a5f5"/><circle cx="28" cy="72" r="15" fill="#ffa726"/><circle cx="72" cy="72" r="15" fill="#66bb6a"/>
  <rect x="39" y="39" width="22" height="22" rx="6" fill="#fff" stroke="#5b4bd6" stroke-width="3"/><circle cx="50" cy="50" r="4" fill="#5b4bd6"/></svg>`;

export default {
  id: 'parchis',
  reglas: [
    'En tu turno toca el dado. Las fichas que puedes mover botan: toca una y avanza esas casillas.',
    'Para salir de casa vale cualquier número.',
    'Si caes en una estrella, tiras otra vez. Si caes en un puente, saltas tres casillas.',
    'Si caes donde hay otra ficha, ¡boing!: rebota hasta su última casa segura. En las casas seguras nadie rebota.',
    'Da la vuelta entera y entra en la meta de tu color. Gana quien mete antes todas sus fichas.',
  ],
  nombre: 'Mini parchís',
  icono: '🎲',
  iconoSvg: TABLERO_SVG,
  min: 2,
  max: 4,
  maquina: true,
  opciones: [
    { id: 'fichas', icono: '♟️', titulo: 'Fichas cada uno', defecto: 2, valores: [{ valor: 1, icono: '1', etiqueta: '1 ficha' }, { valor: 2, icono: '2', etiqueta: '2 fichas' }] },
  ],

  async jugar(raiz, { jugadores, nivel, opciones, comun, volver, terminar, azar = Math.random }) {
    const lados = ladosParchis(jugadores.length);
    const marcador = crearMarcador(jugadores);
    const dado = crearDado();
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-parchis', marcador, volver });
    const quien = (lado) => jugadores[lados.indexOf(lado)];
    const caja = (selector, [fila, col], [alto, ancho] = [1, 1], ...hijos) => el(selector, { style: { gridArea: `${fila + 1} / ${col + 1} / span ${alto} / span ${ancho}` } }, ...hijos);

    const tablero = el('div.tablero-parchis');
    for (let i = 0; i < PARCHIS.casillas; i++) {
      const progreso = ((i - 3 + PARCHIS.casillas) % PARCHIS.casillas) || PARCHIS.casillas; // visto desde el lado de arriba (se repite cada 6)
      const tipo = tipoParchis(progreso);
      const nodo = caja(`div.casilla-parchis${tipo ? `.tipo-${tipo}` : ''}`, posAnillo(i), [1, 1], tipo ? el('span.icono-parchis', ICONOS[tipo]) : null);
      if (tipo === 'segura') { // la salida de cada lado, de su color
        const j = quien(Math.floor(((i - 4 + 24) % 24) / 6));
        if (j) nodo.style.setProperty('--color', j.color);
      }
      nodo.dataset.casilla = i;
      tablero.append(nodo);
    }
    for (let lado = 0; lado < 4; lado++) {
      const j = quien(lado);
      const color = j?.color || '#e6e1f3';
      const casa = caja('div.casa-parchis', CASA[lado]);
      const [f, c] = META[lado];
      const meta = caja('div.meta-parchis', lado % 2 ? [f - 1, c] : [f, c - 1], lado % 2 ? [3, 1] : [1, 3], j ? el('span', '👑') : null);
      [casa, meta].forEach((n) => n.style.setProperty('--color', color));
      meta.dataset.lado = lado;
      tablero.append(casa, meta);
    }
    tablero.append(caja('div.centro-parchis', [2, 2], [3, 3], dado.nodo));

    let fichas = jugadores.map(() => Array(opciones.fichas).fill(0));
    let elegir = null;
    const nodos = jugadores.map((j, i) => fichas[i].map((_, k) => {
      const n = el('button.ficha-tablero.ficha-parchis', { type: 'button', 'aria-label': `Ficha ${k + 1}`, style: { '--color': j.color } }, dibujoFicha(j.ficha));
      n.dataset.jugador = i;
      n.dataset.ficha = k;
      n.addEventListener('click', () => { if (elegir && n.classList.contains('puede')) elegir(k); });
      tablero.append(n);
      return n;
    }));
    const sitio = (i, p) => (p === 0 ? CASA[lados[i]] : p === PARCHIS.meta ? META[lados[i]] : posAnillo(casillaAnillo(lados[i], p)));
    /** Coloca todas las fichas; las que comparten casilla se separan un poco. */
    function colocar() {
      const grupos = new Map();
      fichas.forEach((l, i) => l.forEach((p, k) => {
        const clave = sitio(i, p).join();
        grupos.set(clave, [...(grupos.get(clave) || []), [i, k, p]]);
        nodos[i][k].dataset.progreso = p;
      }));
      for (const [clave, juntas] of grupos) {
        const [f, c] = clave.split(',').map(Number);
        juntas.forEach(([i, k, p], n) => {
          const enMeta = p === PARCHIS.meta;
          const d = (n - (juntas.length - 1) / 2) * (enMeta ? 1 : 0.34);
          nodos[i][k].style.left = `${((c + 0.5 + (enMeta && lados[i] % 2 ? 0 : d)) * 100) / LADO}%`;
          nodos[i][k].style.top = `${((f + 0.5 + (enMeta ? (lados[i] % 2 ? d : 0) : d * 0.5)) * 100) / LADO}%`;
        });
      }
    }
    colocar();
    zona.append(tablero);
    await decir(comun.parchisIntro);

    let turno = 0;
    while (vivo()) {
      await anunciarTurno(marcador, jugadores, turno, comun);
      if (!vivo()) return;
      const maquina = jugadores[turno].maquina;
      const n = await dado.tirar(azar, { maquina });
      if (!vivo()) return;
      await decirCorto(NUMEROS[n - 1], 900);
      if (!vivo()) return;
      let k;
      if (maquina) {
        await esperar(500);
        k = jugadaParchis(fichas, lados, turno, n, nivel, azar);
      } else {
        const pueden = movibles(fichas[turno]);
        pueden.forEach((x) => nodos[turno][x].classList.add('puede'));
        k = await new Promise((r) => { elegir = r; });
        elegir = null;
        nodos[turno].forEach((x) => x.classList.remove('puede'));
      }
      if (!vivo()) return;
      const m = moverParchis(fichas, lados, turno, k, n);
      const nodo = nodos[turno][k];
      nodo.classList.add('se-mueve');
      for (const [paso, p] of m.camino.entries()) {
        fichas[turno][k] = p;
        colocar();
        sonar('toque');
        await decirCorto(NUMEROS[paso], 600);
        if (!vivo()) return;
      }
      if (m.efecto) {
        sonar('estrella');
        if (m.efecto === 'puente') {
          fichas[turno][k] = m.final;
          colocar();
        }
        await decir(m.efecto === 'puente' ? comun.parchisPuente : comun.parchisEstrella);
      }
      nodo.classList.remove('se-mueve');
      if (m.comidas.length) {
        sonar('muelle');
        fichas = m.fichas;
        colocar();
        m.comidas.forEach((c) => mover(nodos[c.j][c.k], [{ scale: 1 }, { scale: '1.3 0.6' }, { scale: '0.7 1.5' }, { scale: '1.15 0.85' }, { scale: 1 }], { duration: 800 }));
        await decir(comun.parchisRebote);
      }
      fichas = m.fichas;
      colocar();
      if (!vivo()) return;
      if (m.llega) {
        sonar('acierto');
        confeti(nodo, { cantidad: 16 });
        if (m.gana) {
          await esperar(1200);
          if (vivo()) terminar({ ganadores: [turno] });
          return;
        }
        await decir(comun.parchisMeta);
      }
      if (!m.otra) turno = siguienteTurno(turno, jugadores.length);
    }
  },
};
