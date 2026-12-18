// Dominó de puntos o de dibujos (fichas del 0 al 5: 21 fichas). Se pone una ficha que tenga lo mismo que una punta;
// si ninguna encaja, se coge del montón, y si el montón se ha acabado, se pasa. Gana quien se queda sin fichas.
// Ayuda: las fichas que encajan brillan un poco.
import { el, boton, esperar, animar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { crearVisual } from '../visual.js';
import { fotosFamilia, favoritos } from '../../core/imagenes.js';
import {
  fichasDomino, repartirDomino, encajesDomino, colocarDomino, jugadaDomino, dominoCerrado, ganadoresPorMenos, siguienteTurno,
} from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, pensar, caraDado } from './comun.js';
import { confeti } from '../efectos.js';

const DIBUJOS = ['🍓', '🐱', '🌸', '👑', '🐰', '⭐'];

export default {
  id: 'domino',
  reglas: [
    "Cada jugador recibe sus fichas; el resto forma el montón.",
    "En tu turno pon una ficha que tenga en un lado el mismo dibujo (o puntos) que una punta de la cadena. Las que encajan brillan.",
    "Si ninguna encaja, roba del montón o pasa.",
    "Gana quien se queda sin fichas el primero.",
  ],
  nombre: 'Dominó',
  icono: '🎲',
  iconoSvg: '<svg viewBox="0 0 100 100"><rect x="8" y="26" width="84" height="48" rx="10" fill="#fff" stroke="#5b4bd6" stroke-width="4"/><line x1="50" y1="32" x2="50" y2="68" stroke="#d6cdf5" stroke-width="4"/><circle cx="29" cy="50" r="7" fill="#5b4bd6"/><circle cx="63" cy="38" r="6" fill="#5b4bd6"/><circle cx="71" cy="50" r="6" fill="#5b4bd6"/><circle cx="79" cy="62" r="6" fill="#5b4bd6"/></svg>',
  min: 2,
  max: 4,
  maquina: true,
  opciones: [
    { id: 'caras', icono: '🎲', valores: [
      { valor: 'dibujos', icono: '🍓', etiqueta: 'Dominó de dibujos' },
      { valor: 'puntos', icono: '', svg: caraDado(3), etiqueta: 'Dominó de puntos' },
      { valor: 'fotos', icono: '👪', etiqueta: 'Dominó con vuestras fotos' },
    ] },
  ],

  async jugar(raiz, { jugadores, nivel, opciones, comun, volver, terminar, azar = Math.random }) {
    const fotos = opciones.caras === 'fotos' ? [...fotosFamilia(), ...favoritos()].slice(0, 6) : [];
    const caras = opciones.caras === 'puntos' ? null
      : [...fotos.map((url) => ({ tipo: 'imagen', valor: url })), ...DIBUJOS.slice(0, 6 - fotos.length).map((e) => ({ tipo: 'emoji', valor: e }))];
    const mitad = (v) => (caras ? el('span.mitad-domino', crearVisual(caras[v]))
      : el('span.mitad-domino.puntos', { html: v ? caraDado(v) : '<svg viewBox="0 0 100 100"></svg>' }));
    const dibujoFicha = ([a, b]) => el('span.ficha-domino', mitad(a), el('span.raya-domino'), mitad(b));

    let { manos, pozo } = repartirDomino(fichasDomino(5), jugadores.length, azar);
    let cadena = [];
    const marcador = crearMarcador(jugadores);
    const contar = () => manos.forEach((m, i) => marcador.puntos(i, String(m.length)));
    contar();
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-domino', marcador, volver });
    const fila = el('div.cadena-domino');
    const mano = el('div.mano-domino');
    const monton = boton([el('span.dorso-domino'), el('b.cuantas-pozo')], () => robar(), { clase: 'monton-domino', etiqueta: 'Coger del montón' });
    zona.append(el('div.mesa-domino', fila), el('div.pie-domino', mano, monton));
    let esperando = null; // resolver de la jugada de la persona: { indice, lado } | 'robar'
    let elegida = null; // ficha con dos lados posibles: se espera a que toque una punta

    // La cadena va en serpiente: una fila de izquierda a derecha, la siguiente de derecha a izquierda, y así (para leerla en orden).
    const porFila = () => {
      const prueba = dibujoFicha([0, 0]);
      fila.replaceChildren(prueba);
      const ancho = prueba.offsetWidth || 130;
      const disponible = (fila.parentElement?.clientWidth || 1000) - 40;
      return Math.max(3, Math.floor((disponible + 6) / (ancho + 6)));
    };
    const pintarMesa = () => {
      const K = porFila();
      const nodos = cadena.map((f, k) => {
        const vuelta = Math.floor(k / K) % 2 === 1; // en las filas de vuelta la ficha se ve girada
        const n = dibujoFicha(vuelta ? [f[1], f[0]] : f);
        if (k === 0 || k === cadena.length - 1) n.classList.add('punta');
        if (f[0] === f[1]) n.classList.add('doble');
        if (elegida) {
          if (k === 0) n.addEventListener('click', () => elegida && resolverJugada({ indice: elegida.indice, lado: 'izq' }));
          if (k === cadena.length - 1) n.addEventListener('click', () => elegida && resolverJugada({ indice: elegida.indice, lado: 'der' }));
          if (k === 0 || k === cadena.length - 1) n.classList.add('elegir-punta');
        }
        return n;
      });
      const filas = [];
      for (let i = 0; i < nodos.length; i += K) {
        const f = el('div.fila-serpiente', ...nodos.slice(i, i + K));
        if (filas.length % 2 === 1) f.classList.add('vuelta');
        filas.push(f);
      }
      fila.classList.toggle('serpiente', filas.length > 1);
      fila.replaceChildren(...(filas.length > 1 ? filas : nodos));
      if (!cadena.length) fila.append(el('span.mesa-vacia', '⬇️'));
      monton.querySelector('.cuantas-pozo').textContent = String(pozo.length);
      monton.classList.toggle('vacio', !pozo.length);
    };
    const pintarMano = (j) => {
      if (jugadores[j].maquina) {
        mano.replaceChildren(...manos[j].map(() => el('span.ficha-domino.tapada', el('span.dorso-domino'))));
        return;
      }
      mano.replaceChildren(...manos[j].map((f, k) => {
        const encaja = encajesDomino(f, cadena).length > 0;
        const b = el('button.ficha-mano', { type: 'button', 'aria-label': 'Ficha' }, dibujoFicha(f));
        b.classList.toggle('encaja', encaja);
        b.classList.toggle('elegida', elegida?.indice === k);
        b.dataset.encaja = encaja ? '1' : '0';
        b.addEventListener('click', () => {
          if (!esperando) return;
          const lados = encajesDomino(f, cadena);
          if (!lados.length) {
            sonar('casi');
            animar(b, 'ladea');
            return;
          }
          if (lados.length === 1) return resolverJugada({ indice: k, lado: lados[0] });
          elegida = { indice: k };
          sonar('toque');
          pintarMesa();
          pintarMano(j);
        });
        return b;
      }));
    };
    const resolverJugada = (j) => {
      if (!esperando) return;
      const r = esperando;
      esperando = null;
      elegida = null;
      r(j);
    };
    const robar = () => {
      if (esperando && pozo.length) resolverJugada('robar');
    };
    pintarMesa();
    await decir(comun.dominoIntro);

    let turno = 0;
    while (vivo()) {
      await anunciarTurno(marcador, jugadores, turno, comun);
      pintarMano(turno);
      let jugada = null;
      // Mientras ninguna encaje, coge del montón (si queda).
      for (;;) {
        const puede = manos[turno].some((f) => encajesDomino(f, cadena).length);
        monton.classList.toggle('latiendo', !puede && pozo.length > 0 && !jugadores[turno].maquina);
        if (!puede && !pozo.length) break;
        if (jugadores[turno].maquina) {
          await pensar(marcador, turno, 800);
          jugada = puede ? jugadaDomino(manos[turno], cadena, nivel, azar) : 'robar';
        } else {
          if (!puede) decir(comun.dominoRoba);
          jugada = await new Promise((r) => { esperando = r; });
        }
        if (!vivo()) return;
        if (jugada !== 'robar') break;
        manos[turno].push(pozo.pop());
        sonar('pop');
        contar();
        pintarMesa();
        pintarMano(turno);
        jugada = null;
      }
      monton.classList.remove('latiendo');
      if (jugada) {
        const [ficha] = manos[turno].splice(jugada.indice, 1);
        cadena = colocarDomino(cadena, ficha, jugada.lado);
        sonar('toque');
        contar();
        pintarMesa();
        pintarMano(turno);
        const fichasMesa = fila.querySelectorAll('.ficha-domino');
        const nueva = jugada.lado === 'izq' ? fichasMesa[0] : fichasMesa[fichasMesa.length - 1];
        nueva?.classList.add('entra');
        if (!manos[turno].length) {
          sonar('acierto');
          confeti(nueva || fila, { cantidad: 18 });
          await esperar(1000);
          if (vivo()) terminar({ ganadores: [turno] });
          return;
        }
      } else {
        await decir(comun.dominoPasa);
      }
      if (dominoCerrado(manos, cadena, pozo)) {
        await decir(comun.dominoCerrado);
        if (vivo()) terminar({ ganadores: ganadoresPorMenos(manos.map((m) => m.length)) });
        return;
      }
      await esperar(400);
      turno = siguienteTurno(turno, jugadores.length);
    }
  },
};
