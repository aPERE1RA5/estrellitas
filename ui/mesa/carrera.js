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
 * Laberinto justo: cada jugador sale de una PUNTA del laberinto (una esquina; con 2, esquinas opuestas) y todos están a la MISMA
 * distancia (en pasos por los pasillos) del tesoro del centro. Cada esquina tiene un bloque de casillas de salida (3×3, o más grande si
 * hace falta): de varios laberintos generados se queda con el de camino más cercano al largo buscado y las salidas más pegadas a su esquina.
 * Devuelve { ...laberinto, salidas, distancia }.
 */
export function laberintoJusto(cols, filas, jugadores, azar = Math.random, candidatos = 200, corto = true, lado = 3) {
  const tesoro = centroLaberinto(cols, filas);
  const n = Math.max(jugadores, 1);
  const objetivo = Math.round(cols * filas * 0.45); // largo del camino de cada uno: ni corto ni eterno (unos 15-20 turnos)
  // Esquinas que se usan: 1 = arriba izquierda; 2 = esquinas opuestas; 3 y 4 = las que hagan falta. El reparto entre jugadores es al azar.
  const esquinas = [[0, 0], [cols - 1, filas - 1], [cols - 1, 0], [0, filas - 1]].slice(0, n);
  for (let i = esquinas.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [esquinas[i], esquinas[j]] = [esquinas[j], esquinas[i]]; }
  const rc = Math.min(lado, Math.floor(cols / 2));
  const rf = Math.min(lado, Math.floor(filas / 2));
  const bloque = ([ec, ef]) => {
    const celdas = [];
    for (let df = 0; df < rf; df++) for (let dc = 0; dc < rc; dc++) {
      celdas.push({ c: (ec === 0 ? dc : cols - 1 - dc), f: (ef === 0 ? df : filas - 1 - df), lejos: dc + df });
    }
    return celdas.map((x) => ({ celda: x.f * cols + x.c, lejos: x.lejos }));
  };
  const bloques = esquinas.map(bloque);
  let mejor = null;
  for (let k = 0; k < candidatos; k++) {
    const lab = generarLaberinto(cols, filas, azar, 0);
    const dist = new Map([[tesoro, 0]]);
    const cola = [tesoro];
    for (let i = 0; i < cola.length; i++) {
      for (const v of vecinosAbiertos(lab, cola[i])) {
        if (dist.has(v)) continue;
        dist.set(v, dist.get(cola[i]) + 1);
        cola.push(v);
      }
    }
    // Distancias que tienen todas las esquinas a la vez; en cada una, la casilla más pegada a su esquina.
    const porEsquina = bloques.map((bl) => {
      const m = new Map();
      for (const { celda, lejos } of bl) {
        const d = dist.get(celda);
        if (d == null || (corto && d < objetivo * 0.6)) continue;
        if (!m.has(d) || lejos < m.get(d).lejos) m.set(d, { celda, lejos });
      }
      return m;
    });
    for (const d of porEsquina[0].keys()) {
      if (!porEsquina.every((m) => m.has(d))) continue;
      const puntos = -Math.abs(d - objetivo) - porEsquina.reduce((s, m) => s + m.get(d).lejos, 0) * 3;
      if (mejor && puntos <= mejor.puntos) continue;
      mejor = { ...lab, salidas: porEsquina.map((m) => m.get(d).celda), distancia: d, puntos };
    }
  }
  if (mejor) return mejor;
  // Casi nunca falta un candidato bueno; antes de aflojar el largo mínimo, se prueba otra vez con más laberintos.
  if (corto && candidatos < 600) return laberintoJusto(cols, filas, jugadores, azar, candidatos * 3, true, lado);
  return corto ? laberintoJusto(cols, filas, jugadores, azar, candidatos, false, lado) : laberintoJusto(cols, filas, jugadores, azar, candidatos, false, lado + 1);
}

/**
 * Cosas por el camino: estrellas ⭐ (se cuentan) y cohetes 🚀 (el próximo turno se andan 3 pasos más). Nunca en las salidas, el tesoro
 * ni pegadas al tesoro. Devuelve [{ tipo: 'estrella' | 'cohete', celda }].
 */
export function colocarObjetos(cols, filas, salidas, azar = Math.random, { estrellas, cohetes } = {}) {
  const tesoro = centroLaberinto(cols, filas);
  const lejos = (c) => Math.abs((c % cols) - (tesoro % cols)) + Math.abs(Math.floor(c / cols) - Math.floor(tesoro / cols)) >= 3;
  const libres = [];
  for (let c = 0; c < cols * filas; c++) if (c !== tesoro && !salidas.includes(c) && lejos(c)) libres.push(c);
  for (let i = libres.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [libres[i], libres[j]] = [libres[j], libres[i]]; }
  const nEstrellas = estrellas ?? Math.round((cols * filas) / 14);
  const nCohetes = cohetes ?? Math.max(2, Math.round((cols * filas) / 40));
  return libres.slice(0, nEstrellas + nCohetes).map((celda, k) => ({ tipo: k < nCohetes ? 'cohete' : 'estrella', celda }));
}

const decirCorto = (t, ms = 600) => Promise.race([decir(t), esperar(ms)]);

export default {
  id: 'carrera',
  reglas: [
    "Cada uno sale de una esquina del laberinto y todos quieren llegar al tesoro del centro.",
    "Todos salen a la misma distancia del tesoro: nadie tiene ventaja.",
    "En tu turno tira el dado: ese número son los pasos que puedes dar.",
    "Toca una casilla que brille para mover tu ficha por los pasillos (sin atravesar paredes).",
    "Por el camino hay estrellas ⭐ para recoger y cohetes 🚀: con un cohete, la próxima vez andas tres pasos más.",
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
    { id: 'cosas', icono: '🚀', valores: [
      { valor: 'si', icono: '🚀', etiqueta: 'Con estrellas y cohetes por el camino' },
      { valor: 'no', icono: '🌀', etiqueta: 'Solo el laberinto' },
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

    const cosas = opciones.cosas === 'no' ? [] : colocarObjetos(cols, filas, salidas, azar);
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
      ...cosas.map((o) => {
        o.nodo = svgEmoji(o.tipo === 'cohete' ? '🚀' : '⭐', (o.celda % cols) * C + C / 2, Math.floor(o.celda / cols) * C + C / 2, C * 0.62, `cosa-carrera ${o.tipo}`).nodo;
        o.nodo.dataset.celda = o.celda; // lo usa la prueba automática
        return o.nodo;
      }),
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

    const estrellas = jugadores.map(() => 0);
    const extra = jugadores.map(() => 0); // pasos de más del próximo turno (cohetes)
    const rotular = (k) => marcador.puntos(k, `${estrellas[k] ? `⭐${estrellas[k]}` : ''}${extra[k] ? '🚀' : ''}`);
    if (cosas.length) await decir(comun.carreraCosas);

    let turno = 0;
    while (vivo()) {
      await anunciarTurno(marcador, jugadores, turno, comun);
      const tirada = await dado.tirar(azar, { maquina: jugadores[turno].maquina });
      if (!vivo()) return;
      const n = tirada + extra[turno];
      if (extra[turno]) { extra[turno] = 0; rotular(turno); }
      const alcance = alcanzables(vecinos, pos[turno], n);
      let destino;
      if (jugadores[turno].maquina) {
        await decirCorto(NUMEROS[tirada - 1], 800);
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
        const cosa = cosas.find((o) => o.celda === c && !o.cogida);
        if (cosa) {
          cosa.cogida = true;
          cosa.nodo.remove();
          confeti(fichas[turno], { cantidad: 10 });
          if (cosa.tipo === 'estrella') {
            estrellas[turno]++;
            sonar('estrella');
          } else {
            extra[turno] += 3;
            sonar('acierto');
            await decirCorto(comun.carreraCohete, 2500);
          }
          rotular(turno);
        }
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
