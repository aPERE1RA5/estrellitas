// El parchís de toda la vida (68 casillas, pasillo de color y casas en las esquinas) con reglas suaves: se sale de casa con cualquier
// número, se llega con el número exacto (si te pasas, rebotas) y la ficha comida rebota solo hasta la última estrella por la que pasó. Un seis tira otra vez.
import { el, esperar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { NUMEROS } from '../../core/numeros.js';
import { siguienteTurno } from '../../core/mesa.js';
import { PARCHIS, ladosParchis, casillaParchis, esSeguro, movibles, moverParchis, jugadaParchis } from '../../core/parchis.js';
import { CASAS_PARCHIS, METAS_PARCHIS, centroParchis, rectPasillo } from '../../core/tableros.js';
import { asegurarMiniaturas, asegurarYo, IDS_TABLEROS } from '../../core/imagenes.js';
import { tableroParchis } from './tableros.js';
import { COLORES_JUGADOR, crearAyudaCasillas, crearMarcador, pantallaJuego, anunciarTurno, crearDado, dibujoFicha } from './comun.js';
import { confeti, mover } from '../efectos.js';

const decirCorto = (texto, ms) => Promise.race([decir(texto), esperar(ms)]);
const TABLERO_SVG = `<svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="18" fill="#fff" stroke="#d6cdf5" stroke-width="4"/>
  <circle cx="28" cy="28" r="15" fill="#ff7eb6"/><circle cx="72" cy="28" r="15" fill="#42a5f5"/><circle cx="28" cy="72" r="15" fill="#ffa726"/><circle cx="72" cy="72" r="15" fill="#66bb6a"/>
  <rect x="39" y="39" width="22" height="22" rx="6" fill="#fff" stroke="#5b4bd6" stroke-width="3"/><circle cx="50" cy="50" r="4" fill="#5b4bd6"/></svg>`;

export default {
  id: 'parchis',
  reglas: [
    'En tu turno toca el dado. Las fichas que puedes mover botan: toca una y avanza esas casillas.',
    'Para salir de casa vale cualquier número. Si sacas un seis, tiras otra vez.',
    'Si caes donde hay otra ficha, ¡boing!: rebota hasta la última estrella por la que pasó. En las estrellas nadie rebota.',
    'Da la vuelta entera y sube por el pasillo de tu color hasta el centro. Gana quien mete antes todas sus fichas.',
    'Para entrar en el centro hace falta el número exacto: si te pasas, rebotas y vuelves atrás lo que te sobra.',
  ],
  casillas: [
    { icono: '⭐', texto: 'La estrella: aquí nadie te hace rebotar.' },
    { icono: '🐰', texto: 'Si caes donde hay otra ficha, esa ficha rebota hasta su última estrella.' },
    { icono: '🎲', texto: 'Con un seis tiras otra vez.' },
    { icono: '🏆', texto: 'La meta: hay que llegar con el número exacto. Si te pasas, rebotas.' },
  ],
  nombre: 'Parchís',
  icono: '🎲',
  iconoSvg: TABLERO_SVG,
  min: 2,
  max: 4,
  maquina: true,
  opciones: [
    { id: 'fichas', icono: '♟️', titulo: 'Fichas cada uno', defecto: 1, valores: [{ valor: 1, icono: '1', etiqueta: '1 ficha' }, { valor: 2, icono: '2', etiqueta: '2 fichas' }, { valor: 4, icono: '4', etiqueta: '4 fichas' }] },
  ],

  async jugar(raiz, { jugadores, nivel, opciones, comun, volver, terminar, azar = Math.random }) {
    const lados = ladosParchis(jugadores.length);
    const marcador = crearMarcador(jugadores);
    const dado = crearDado();
    const ayuda = crearAyudaCasillas(this.casillas, comun);
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-parchis', marcador, volver, extra: ayuda.boton });
    const suyas = IDS_TABLEROS.filter((id) => id.startsWith('parchis-'));
    await Promise.all([asegurarMiniaturas(['parchis-centro']), asegurarYo(suyas)]).catch(() => {});
    if (!vivo()) return;
    // Cada lado, del color de quien juega en él; los que sobran, con los colores que quedan (el tablero siempre tiene cuatro).
    const libres = COLORES_JUGADOR.filter((c) => !jugadores.some((j) => j.color === c));
    const colores = [0, 1, 2, 3].map((lado) => jugadores[lados.indexOf(lado)]?.color || libres.shift());
    const plano = tableroParchis(colores);
    const tablero = el('div.tablero-dibujado.tablero-parchis', { style: { '--proporcion': 1 } }, plano.dibujo);

    let fichas = jugadores.map(() => Array(opciones.fichas).fill(0));
    let elegir = null;
    const nodos = jugadores.map((j, i) => fichas[i].map((_, k) => {
      const n = el('button.ficha-parchis', { type: 'button', 'aria-label': `Ficha ${k + 1}`, style: { '--color': j.color } }, dibujoFicha(j.ficha));
      n.dataset.jugador = i;
      n.dataset.ficha = k;
      n.addEventListener('click', () => { if (elegir && n.classList.contains('puede')) elegir(k); });
      tablero.append(n);
      return n;
    }));
    const pasillo = (lado, k) => { const r = rectPasillo(lado, k); return [r.x + r.ancho / 2, r.y + r.alto / 2]; };
    const sitio = (i, p) => (p === 0 ? CASAS_PARCHIS[lados[i]] : p === PARCHIS.meta ? METAS_PARCHIS[lados[i]]
      : p > PARCHIS.camino ? pasillo(lados[i], p - PARCHIS.camino) : centroParchis(casillaParchis(lados[i], p)));
    /** Coloca todas las fichas; las que comparten casilla se separan un poco (en casa, de dos en dos). */
    function colocar() {
      const grupos = new Map();
      fichas.forEach((l, i) => l.forEach((p, k) => {
        const clave = sitio(i, p).join();
        grupos.set(clave, [...(grupos.get(clave) || []), [i, k, p]]);
        nodos[i][k].dataset.progreso = p;
      }));
      for (const juntas of grupos.values()) {
        juntas.forEach(([i, k, p], n) => {
          const [x, y] = sitio(i, p);
          const c = n - (juntas.length - 1) / 2;
          // En casa, en los cuatro huecos; en el camino, a lo ancho de la casilla.
          const [dx, dy] = p === 0 ? (juntas.length === 1 ? [0, 0] : [n % 2 ? 48 : -48, juntas.length === 2 ? 0 : n < 2 ? -48 : 48])
            : p === PARCHIS.meta ? (lados[i] % 2 ? [0, c * 38] : [c * 38, 0])
              : tumbada(i, p) ? [c * 58, 0] : [0, c * 58];
          const [l, t] = plano.a100([x + dx, y + dy]);
          nodos[i][k].style.left = `${l}%`;
          nodos[i][k].style.top = `${t}%`;
        });
      }
    }
    // En los brazos de arriba y abajo las casillas son más anchas que altas; en los otros, al revés.
    const tumbada = (i, p) => (p > PARCHIS.camino ? lados[i] % 2 === 0 : Math.floor(((casillaParchis(lados[i], p) + 8) % 68) / 17) % 2 === 0);
    colocar();
    zona.append(el('div.marco-tablero', tablero), el('div.lado-dado', dado.nodo));
    await decir(comun.parchisIntro);

    let turno = 0;
    while (vivo()) {
      await ayuda.cerrada();
      if (!vivo()) return;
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
      nodo.classList.remove('se-mueve');
      if (m.rebota) {
        sonar('muelle');
        await decir(comun.ocaRebote);
        if (!vivo()) return;
      }
      if (m.comidas.length) {
        sonar('muelle');
        fichas = m.fichas;
        colocar();
        m.comidas.forEach((c) => mover(nodos[c.j][c.k], [{ scale: 1 }, { scale: '1.3 0.6' }, { scale: '0.7 1.5' }, { scale: '1.15 0.85' }, { scale: 1 }], { duration: 800 }));
        await decir(comun.parchisRebote);
      } else if (!m.llega && esSeguro(casillaParchis(lados[turno], m.final))) {
        sonar('estrella');
        await decir(comun.parchisEstrella);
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
      if (m.otra) await decir(comun.parchisSeis);
      else turno = siguienteTurno(turno, jugadores.length);
    }
  },
};
