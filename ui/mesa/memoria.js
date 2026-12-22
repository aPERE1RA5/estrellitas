// Memoria por turnos: cada jugador da la vuelta a dos cartas; si son pareja se las queda y vuelve a jugar.
// Cartas: fotos de la familia, sus personajes y dibujos de la app. La tablet recuerda más o menos según su nivel.
import { el, esperar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { crearVisual, dorsoCarta } from '../visual.js';
import { fotosFamilia, favoritos } from '../../core/imagenes.js';
import { eleccionMemoria, RECUERDO_MEMORIA, ganadoresPorPuntos, siguienteTurno } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, pensar } from './comun.js';
import { confeti } from '../efectos.js';

const DIBUJOS = ['🍓', '🧁', '🍪', '👑', '🎀', '🐰', '🌸', '💎', '🦄', '🐱', '🐶', '⭐', '🍎', '🐥', '🦋', '🌈', '🐼', '🎈', '🍰', '🐟', '🐸', '🍌', '🚗', '🌷'];
const mezclar = (l, azar) => [...l].sort(() => azar() - 0.5);

export default {
  id: 'memoria-turnos',
  reglas: [
    "Las cartas están boca abajo. En tu turno destapa dos.",
    "Si son iguales, son tuyas y vuelves a jugar.",
    "Si no, se vuelven a tapar y le toca al siguiente: ¡hay que acordarse de dónde estaban!",
    "Cuando no quedan cartas, gana quien tiene más parejas.",
  ],
  nombre: 'Memoria por turnos',
  icono: '🃏',
  min: 2,
  max: 4,
  maquina: true,
  opciones: [
    { id: 'cartas', titulo: 'Cartas', icono: '🖼️', valores: [
      { valor: 'mezcla', icono: '👪', etiqueta: 'Mezcla', ayuda: 'Fotos de la familia, personajes y dibujos' },
      { valor: 'fotos', icono: '📷', etiqueta: 'Fotos de la familia', ayuda: 'Solo las fotos de la familia (si faltan, se completan con dibujos)' },
      { valor: 'personajes', icono: '👸', etiqueta: 'Personajes', ayuda: 'Solo los personajes que habéis subido (si faltan, se completan con dibujos)' },
      { valor: 'dibujos', icono: '🍓', etiqueta: 'Dibujos de la app', ayuda: 'Solo dibujos de la app' },
    ] },
    { id: 'parejas', titulo: 'Parejas', icono: '🃏', valores: [
      { valor: 8, icono: '8', etiqueta: '8 parejas' },
      { valor: 10, icono: '10', etiqueta: '10 parejas' },
      { valor: 12, icono: '12', etiqueta: '12 parejas' },
      { valor: 15, icono: '15', etiqueta: '15 parejas' },
    ], defecto: 15 },
  ],

  async jugar(raiz, { jugadores, nivel, opciones, comun, volver, terminar, azar = Math.random }) {
    const n = Number(opciones.parejas) || 15;
    const modo = opciones.cartas || 'mezcla';
    const pool = modo === 'dibujos' ? [] : modo === 'fotos' ? fotosFamilia() : modo === 'personajes' ? favoritos() : [...fotosFamilia(), ...favoritos()];
    // Con una sola clase de imágenes se usan todas las que haya; con la mezcla, como mucho la mitad de las cartas.
    const fotos = mezclar(pool, azar).slice(0, modo === 'mezcla' ? Math.ceil(n / 2) : n);
    const visuales = [
      ...fotos.map((url) => ({ tipo: 'imagen', valor: url })),
      ...mezclar(DIBUJOS, azar).slice(0, n - fotos.length).map((e) => ({ tipo: 'emoji', valor: e })),
    ];
    const cartas = mezclar(visuales.flatMap((v, k) => [{ par: k, visual: v }, { par: k, visual: v }]), azar);
    const marcador = crearMarcador(jugadores);
    const puntos = jugadores.map(() => 0);
    jugadores.forEach((_, i) => marcador.puntos(i, '0'));
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-memoria-turnos', marcador, volver });
    const filas = cartas.length <= 12 ? 3 : cartas.length <= 32 ? 4 : 5;
    const tablero = el('div.tablero', { style: { '--cols': Math.ceil(cartas.length / filas), '--filas': filas, '--cols-v': filas, '--filas-v': Math.ceil(cartas.length / filas) } });
    const memoriaTablet = new Map();
    let esperando = null;
    let turno = 0;

    cartas.forEach((c, i) => {
      c.el = el('button.carta', { type: 'button', 'aria-label': 'Carta' },
        el('span.carta-interior', el('span.cara.dorso', { 'aria-hidden': 'true' }, dorsoCarta()), el('span.cara.frente', crearVisual(c.visual))));
      c.el.dataset.par = c.par; // lo usa la prueba automática
      c.el.dataset.indice = i;
      c.el.addEventListener('click', () => {
        if (!esperando || c.hecha || c.el.classList.contains('volteada') || jugadores[turno].maquina) return;
        const r = esperando;
        esperando = null;
        r(i);
      });
      tablero.append(c.el);
    });
    zona.append(el('div.juego-memoria', tablero));
    await decir(comun.memoriaTurnosIntro);

    const elegir = async (primera) => {
      if (jugadores[turno].maquina) {
        await pensar(marcador, turno, 700);
        return eleccionMemoria(cartas, memoriaTablet, primera, azar);
      }
      return new Promise((r) => { esperando = r; });
    };
    const ver = (i) => {
      cartas[i].el.classList.add('volteada');
      sonar('toque');
      if (azar() < RECUERDO_MEMORIA[nivel]) memoriaTablet.set(i, cartas[i].par);
    };

    await anunciarTurno(marcador, jugadores, turno, comun);
    while (vivo()) {
      const a = await elegir(null);
      if (!vivo()) return;
      ver(a);
      const b = await elegir(a);
      if (!vivo()) return;
      ver(b);
      await esperar(700);
      if (cartas[a].par === cartas[b].par) {
        cartas[a].hecha = cartas[b].hecha = true;
        memoriaTablet.delete(a);
        memoriaTablet.delete(b);
        for (const k of [a, b]) {
          cartas[k].el.classList.add('pareja');
          cartas[k].el.style.setProperty('--color', jugadores[turno].color);
        }
        puntos[turno]++;
        marcador.puntos(turno, String(puntos[turno]));
        sonar('acierto');
        confeti(cartas[b].el, { cantidad: 8 });
        if (cartas.every((c) => c.hecha)) {
          await esperar(900);
          if (vivo()) terminar({ ganadores: ganadoresPorPuntos(puntos) });
          return;
        }
        await decir(comun.memoriaTurnosPareja);
      } else {
        sonar('casi');
        await esperar(900);
        cartas[a].el.classList.remove('volteada');
        cartas[b].el.classList.remove('volteada');
        turno = siguienteTurno(turno, jugadores.length);
        await anunciarTurno(marcador, jugadores, turno, comun);
      }
    }
  },
};
