// Carrera de laberintos: todos salen de una esquina del mismo laberinto y buscan el tesoro del centro. Por turnos, se tira
// el dado y se puede andar hasta ese número de pasos: las casillas a las que se llega brillan y se toca una. La ficha
// va contando los pasos en voz alta. Sin prisas: no hay tiempo, gana quien llega antes al tesoro.
import { el, esperar, svg } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { rellenar } from '../../core/frases.js';
import { NUMEROS } from '../../core/numeros.js';
import { svgEmoji } from '../ilustraciones.js';
import { generarLaberinto, vecinosAbiertos, caminoEntre, clavePaso } from '../../games/laberinto.js';
import { alcanzables, centroLaberinto, jugadaCarrera, siguienteTurno } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, pensar, crearDado, dibujoFicha } from './comun.js';
import { confeti } from '../efectos.js';

// Tamaños impares (el tesoro queda en el centro) y largos: de 9×7 a 13×11.
const TAMANOS = { pequeno: [9, 7], mediano: [11, 9], grande: [13, 11] };
const CANDIDATOS = 160;
const C = 10;

/**
 * Laberinto justo: todos salen a la MISMA distancia (en pasos por los pasillos) del tesoro y cada uno por un pasillo distinto
 * del centro si se puede. De varios laberintos generados se queda con el de salidas más lejanas y repartidas.
 * Devuelve { ...laberinto, salidas, distancia }.
 */
export function laberintoJusto(cols, filas, jugadores, azar = Math.random, candidatos = 40, corto = true) {
  const tesoro = centroLaberinto(cols, filas);
  const n = Math.max(jugadores, 1);
  const objetivo = Math.round(cols * filas * 0.45); // largo del camino de cada uno: ni corto ni eterno (unos 15-20 turnos)
  let mejor = null;
  for (let k = 0; k < candidatos; k++) {
    const lab = generarLaberinto(cols, filas, azar, 0);
    // Anchura desde el tesoro: distancia de cada casilla y por qué pasillo del centro se llega a ella.
    const dist = new Map([[tesoro, 0]]);
    const rama = new Map([[tesoro, -1]]);
    const cola = [tesoro];
    for (let i = 0; i < cola.length; i++) {
      for (const v of vecinosAbiertos(lab, cola[i])) {
        if (dist.has(v)) continue;
        dist.set(v, dist.get(cola[i]) + 1);
        rama.set(v, cola[i] === tesoro ? v : rama.get(cola[i]));
        cola.push(v);
      }
    }
    const porDistancia = new Map();
    for (const [c, d] of dist) if (d > 0) porDistancia.set(d, [...(porDistancia.get(d) || []), c]);
    for (const [d, celdas] of porDistancia) {
      if (celdas.length < n || (corto && d < objetivo * 0.6)) continue; // nunca un camino cortísimo (solo si no hay otro)
      const ramas = new Set(celdas.map((c) => rama.get(c))).size;
      const puntos = Math.min(ramas, n) * 12 - Math.abs(d - objetivo);
      if (mejor && puntos <= mejor.puntos) continue;
      // Una casilla por pasillo del centro, y las que falten, lo más lejos posible de las ya elegidas.
      const manhattan = (x, y) => Math.abs((x % cols) - (y % cols)) + Math.abs(Math.floor(x / cols) - Math.floor(y / cols));
      const salidas = [];
      const libres = [...celdas];
      while (salidas.length < n) {
        const usadas = new Set(salidas.map((c) => rama.get(c)));
        const sinUsar = libres.filter((c) => !usadas.has(rama.get(c)));
        const grupo = sinUsar.length ? sinUsar : libres;
        const lejos = (c) => (salidas.length ? Math.min(...salidas.map((o) => manhattan(c, o))) : 0);
        const elegida = grupo.reduce((m, c) => (lejos(c) > lejos(m) ? c : m));
        salidas.push(elegida);
        libres.splice(libres.indexOf(elegida), 1);
      }
      mejor = { ...lab, salidas, distancia: d, puntos };
    }
  }
  return mejor || laberintoJusto(cols, filas, jugadores, azar, candidatos, false);
}

const decirCorto = (t, ms = 600) => Promise.race([decir(t), esperar(ms)]);

export default {
  id: 'carrera',
  reglas: [
    "Cada uno sale de su casilla de color y todos quieren llegar al tesoro del centro.",
    "Todos salen a la misma distancia del tesoro: nadie tiene ventaja.",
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
    const lab = laberintoJusto(cols, filas, jugadores.length, azar);
    const tesoro = centroLaberinto(cols, filas);
    const salidas = lab.salidas;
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
