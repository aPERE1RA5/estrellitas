// Tablero de recorrido común (escaleras y toboganes, la oca): se tira el dado, la ficha avanza contando las casillas
// en voz alta y las casillas especiales hacen su efecto (saltos, tirar otra vez, descansar un turno). Gana quien llega antes.
import { el, esperar, svg } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { NUMEROS } from '../../core/numeros.js';
import { posCasilla, moverTablero, siguienteTurno } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, crearDado, dibujoFicha } from './comun.js';
import { confeti } from '../efectos.js';

const nombreNumero = (n) => NUMEROS[n - 1] || String(n);
const decirCorto = (texto, ms = 650) => Promise.race([decir(texto), esperar(ms)]);

/**
 * `cfg`: { clase, tablero, meta (icono de la última casilla), intro (clave de frase), tipos: { tipo: { icono, frase } },
 * dibujarSaltos: pinta escaleras y toboganes encima }. Cada casilla se puede tocar para oír qué hace.
 */
export async function jugarRecorrido(raiz, { jugadores, comun, volver, terminar, azar = Math.random }, cfg) {
  const { casillas, cols, especiales } = cfg.tablero;
  const filas = Math.ceil(casillas / cols);
  const marcador = crearMarcador(jugadores);
  const dado = crearDado();
  const { zona, vivo } = pantallaJuego(raiz, { clase: cfg.clase, marcador, volver, extra: null });

  // Centro de una casilla en % del tablero (0 = la salida, debajo de la casilla 1).
  const centro = (n) => {
    if (n <= 0) return [100 / cols / 2, 100 + 6];
    const { fila, col } = posCasilla(n, cols);
    return [((col + 0.5) * 100) / cols, ((filas - 1 - fila + 0.5) * 100) / filas];
  };

  const tablero = el('div.tablero-escaleras', { style: { '--cols': cols, '--filas': filas } });
  for (let n = 1; n <= casillas; n++) {
    const { fila, col } = posCasilla(n, cols);
    const tipo = n === casillas ? 'meta' : especiales[n]?.tipo;
    const info = tipo === 'meta' ? { icono: cfg.meta, frase: cfg.fraseMeta } : cfg.tipos[tipo];
    const casilla = el('div.casilla-escaleras', { style: { gridColumn: col + 1, gridRow: filas - fila } },
      el('span.numero-casilla', String(n)),
      info?.icono && !(cfg.dibujarSaltos && ['escalera', 'tobogan'].includes(tipo))
        ? el(`span.${tipo === 'meta' ? 'meta-castillo' : 'icono-casilla'}`, info.icono) : null);
    casilla.classList.toggle('par', (fila + col) % 2 === 0);
    if (tipo) casilla.classList.add('especial', `tipo-${tipo}`);
    casilla.dataset.casilla = n;
    if (info?.frase) {
      // Tocar una casilla especial dice qué hace (y la meta aplaude).
      casilla.tabIndex = 0;
      casilla.setAttribute('role', 'button');
      casilla.setAttribute('aria-label', tipo);
      casilla.addEventListener('click', () => {
        sonar('toque');
        if (tipo === 'meta' && vivo()) confeti(casilla, { cantidad: 12 });
        decir(comun[info.frase]);
      });
    }
    tablero.append(casilla);
  }
  if (cfg.dibujarSaltos) {
    // Escaleras (marrones, con peldaños) y toboganes (de colores) encima de las casillas.
    const capa = svg('svg', { class: 'capa-saltos', viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    for (const [de, e] of Object.entries(especiales).filter(([, x]) => x.tipo === 'escalera' || x.tipo === 'tobogan')) {
      const [x1, y1] = centro(Number(de));
      const [x2, y2] = centro(e.a);
      if (e.a > Number(de)) {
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
  }
  const fichas = jugadores.map((j, i) => {
    const f = el('div.ficha-tablero', { style: { '--color': j.color } }, dibujoFicha(j.ficha));
    f.dataset.jugador = i;
    tablero.append(f);
    return f;
  });
  const posiciones = jugadores.map(() => 0);
  const descanso = jugadores.map(() => 0);
  const colocar = (i) => {
    const [x, y] = centro(posiciones[i]);
    // Si hay varias fichas en la misma casilla, se separan un poco.
    const juntas = posiciones.map((p, k) => (p === posiciones[i] ? k : -1)).filter((k) => k >= 0);
    const desvio = (juntas.indexOf(i) - (juntas.length - 1) / 2) * (posiciones[i] === 0 ? 9 : 3.2);
    fichas[i].style.left = `${x + desvio}%`;
    fichas[i].style.top = `${y + (juntas.length > 1 ? desvio * 0.4 : 0)}%`;
  };
  const colocarTodas = () => jugadores.forEach((_, i) => colocar(i));
  colocarTodas();
  zona.append(el('div.marco-escaleras', tablero), el('div.lado-dado', dado.nodo));
  await decir(comun[cfg.intro]);

  let turno = 0;
  while (vivo()) {
    await anunciarTurno(marcador, jugadores, turno, comun);
    if (!vivo()) return;
    if (descanso[turno] > 0) {
      // Descansa este turno (sin castigo: es una siesta) y pasa al siguiente.
      descanso[turno]--;
      sonar('toque');
      await decir(comun.recorridoDescansa);
      turno = siguienteTurno(turno, jugadores.length);
      continue;
    }
    const n = await dado.tirar(azar, { maquina: jugadores[turno].maquina });
    if (!vivo()) return;
    await decirCorto(nombreNumero(n), 900);
    const mov = moverTablero(posiciones[turno], n, cfg.tablero);
    for (const [k, c] of mov.camino.entries()) {
      posiciones[turno] = c;
      colocar(turno);
      sonar('toque');
      await decirCorto(nombreNumero(k + 1), 600);
      if (!vivo()) return;
    }
    colocarTodas();
    if (mov.rebota) {
      sonar('pop');
      await decir(comun.ocaRebote);
      if (!vivo()) return;
    }
    if (mov.efecto) {
      const info = cfg.tipos[mov.efecto.tipo];
      const sube = mov.salto != null && mov.salto > mov.camino.at(-1);
      sonar(mov.pierde || (mov.salto != null && !sube) ? 'pop' : 'estrella');
      if (mov.salto != null) {
        fichas[turno].classList.add(sube ? 'subiendo' : 'resbalando');
        await esperar(300);
        posiciones[turno] = mov.salto;
        colocarTodas();
      }
      if (info?.frase) await decir(comun[info.frase]);
      fichas[turno].classList.remove('subiendo', 'resbalando');
      if (mov.pierde) descanso[turno] = mov.pierde;
    }
    if (mov.gana) {
      confeti(fichas[turno], { cantidad: 20 });
      await esperar(900);
      if (vivo()) terminar({ ganadores: [turno] });
      return;
    }
    if (!mov.otra) turno = siguienteTurno(turno, jugadores.length);
  }
}
