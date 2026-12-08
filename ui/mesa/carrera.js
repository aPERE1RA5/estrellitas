// Carrera de laberintos: todos salen de una esquina del mismo laberinto y buscan el tesoro del centro. Por turnos, se tira
// el dado y se puede andar hasta ese número de pasos: las casillas a las que se llega brillan y se toca una. La ficha
// va contando los pasos en voz alta. Sin prisas: no hay tiempo, gana quien llega antes al tesoro.
import { el, esperar, svg } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { rellenar } from '../../core/frases.js';
import { NUMEROS } from '../../core/numeros.js';
import { svgEmoji } from '../ilustraciones.js';
import { mejorLaberinto, vecinosAbiertos, caminoEntre, clavePaso } from '../../games/laberinto.js';
import { alcanzables, salidasLaberinto, centroLaberinto, jugadaCarrera, siguienteTurno } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, pensar, crearDado, dibujoFicha } from './comun.js';
import { confeti } from '../efectos.js';

const TAMANOS = { pequeno: [7, 5], mediano: [9, 7], grande: [11, 9] };
const C = 10;
const decirCorto = (t, ms = 600) => Promise.race([decir(t), esperar(ms)]);

export default {
  id: 'carrera',
  reglas: [
    "Todos salen del mismo lado del laberinto y quieren llegar al centro.",
    "En tu turno tira el dado: ese número son los pasos que puedes dar.",
    "Toca una casilla que brille para mover tu ficha por los pasillos (sin atravesar paredes).",
    "Gana quien llega primero a la meta.",
  ],
  nombre: 'Carrera de laberintos',
  icono: '🌀',
  min: 1,
  max: 4,
  maquina: true,
  opciones: [
    { id: 'tamano', icono: '🌀', valores: [
      { valor: 'pequeno', icono: '🐣', etiqueta: 'Laberinto pequeño' },
      { valor: 'mediano', icono: '🐥', etiqueta: 'Laberinto mediano' },
      { valor: 'grande', icono: '🦉', etiqueta: 'Laberinto grande' },
    ] },
  ],

  async jugar(raiz, { jugadores, nivel, opciones, comun, volver, terminar, azar = Math.random }) {
    const [cols, filas] = TAMANOS[opciones.tamano] || TAMANOS.mediano;
    const lab = mejorLaberinto(cols, filas, azar, 4);
    const tesoro = centroLaberinto(cols, filas);
    const salidas = salidasLaberinto(cols, filas);
    const vecinos = (c) => vecinosAbiertos(lab, c);
    const marcador = crearMarcador(jugadores);
    const dado = crearDado();
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-carrera', marcador, volver });

    const dibujo = svg('svg', { class: 'laberinto-carrera', viewBox: `-1 -1 ${cols * C + 2} ${filas * C + 2}` });
    const capaBrillos = svg('g', { class: 'brillos' });
    const capaToques = svg('g', { class: 'toques-carrera' }); // por encima de todo: el 💎, las paredes y las fichas no tapan el toque
    const paredes = [];
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < cols; c++) {
        const i = f * cols + c;
        if (c < cols - 1 && !lab.pasos.has(clavePaso(i, i + 1))) paredes.push(`M${(c + 1) * C} ${f * C}V${(f + 1) * C}`);
        if (f < filas - 1 && !lab.pasos.has(clavePaso(i, i + cols))) paredes.push(`M${c * C} ${(f + 1) * C}H${(c + 1) * C}`);
      }
    }
    dibujo.append(
      svg('rect', { class: 'suelo-carrera', x: 0, y: 0, width: cols * C, height: filas * C, rx: 2 }),
      ...salidas.slice(0, jugadores.length).map((s, k) => svg('rect', {
        class: 'salida-carrera', x: (s % cols) * C + 1, y: Math.floor(s / cols) * C + 1, width: C - 2, height: C - 2, rx: 2, fill: jugadores[k].color,
      })),
      capaBrillos,
      svg('path', { class: 'paredes-carrera', d: paredes.join('') }),
      svg('rect', { class: 'borde-carrera', x: 0, y: 0, width: cols * C, height: filas * C, rx: 1 }),
      svgEmoji('💎', (tesoro % cols) * C + C / 2, Math.floor(tesoro / cols) * C + C / 2, C * 0.8, 'tesoro-carrera').nodo,
      capaToques,
    );
    const marco = el('div.marco-carrera', { style: { aspectRatio: `${cols} / ${filas}` } }, dibujo);
    const pos = jugadores.map((_, k) => salidas[k]);
    const fichas = jugadores.map((j, k) => {
      const f = el('div.ficha-tablero.ficha-carrera', { style: { '--color': j.color, '--lado': `${100 / cols}%` } }, dibujoFicha(j.ficha));
      f.dataset.jugador = k;
      marco.append(f);
      return f;
    });
    const colocar = () => jugadores.forEach((_, k) => {
      const juntas = pos.map((p, i) => (p === pos[k] ? i : -1)).filter((i) => i >= 0);
      const d = (juntas.indexOf(k) - (juntas.length - 1) / 2) * 18;
      fichas[k].style.left = `${(((pos[k] % cols) + 0.5) * 100) / cols}%`;
      fichas[k].style.top = `${((Math.floor(pos[k] / cols) + 0.5) * 100) / filas}%`;
      fichas[k].style.translate = `calc(-50% + ${d}%) -50%`;
    });
    colocar();
    zona.append(marco, el('div.lado-dado', dado.nodo));
    await decir(comun.carreraIntro);

    let turno = 0;
    while (vivo()) {
      await anunciarTurno(marcador, jugadores, turno, comun);
      const n = await dado.tirar(azar, { maquina: jugadores[turno].maquina });
      if (!vivo()) return;
      const alcance = alcanzables(vecinos, pos[turno], n);
      let destino;
      if (jugadores[turno].maquina) {
        await decirCorto(NUMEROS[n - 1], 800);
        await pensar(marcador, turno, 700);
        destino = jugadaCarrera(caminoEntre(lab, pos[turno], tesoro), alcance, nivel, azar);
      } else {
        decir(rellenar(comun.carreraMueve, { n: NUMEROS[n - 1] }));
        destino = await new Promise((resolver) => {
          capaBrillos.replaceChildren(...[...alcance.keys()].map((c) => {
            const r = svg('rect', {
              class: `alcanzable${c === tesoro ? ' es-tesoro' : ''}`, x: (c % cols) * C + 1.5, y: Math.floor(c / cols) * C + 1.5, width: C - 3, height: C - 3, rx: 3,
            });
            return r;
          }));
          // Zonas de toque transparentes, encima del tesoro: se puede tocar el 💎 mismo y ganar.
          capaToques.replaceChildren(...[...alcance.keys()].map((c) => {
            const t = svg('rect', { class: 'toque-carrera', x: (c % cols) * C, y: Math.floor(c / cols) * C, width: C, height: C });
            t.dataset.celda = c; // lo usa la prueba automática
            t.addEventListener('click', () => resolver(c));
            return t;
          }));
        });
        capaBrillos.replaceChildren();
        capaToques.replaceChildren();
      }
      if (!vivo()) return;
      const camino = caminoEntre(lab, pos[turno], destino).slice(1);
      for (const [k, c] of camino.entries()) {
        pos[turno] = c;
        colocar();
        sonar('toque');
        await decirCorto(NUMEROS[k], 550);
        if (!vivo()) return;
      }
      if (pos[turno] === tesoro) {
        sonar('acierto');
        confeti(fichas[turno], { cantidad: 22 });
        await esperar(1000);
        if (vivo()) terminar({ ganadores: [turno] });
        return;
      }
      turno = siguienteTurno(turno, jugadores.length);
    }
  },
};
