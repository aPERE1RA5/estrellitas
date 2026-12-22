// Bingo de números (1 al 20) o de dibujos: cada jugador tiene un cartón de 6. La tablet «canta» la bola (la dice y la
// enseña) y cada uno toca la suya en su cartón. Si alguien no se da cuenta, la casilla brilla. El primero que llena
// su cartón canta ¡bingo! La siguiente bola sale cuando se toca el bombo (sin prisa: sin tiempo).
import { el, boton, esperar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { crearVisual } from '../visual.js';
import { nombreNumero } from '../../core/numeros.js';
import { cartonesBingo, siguienteBola, cartonLleno, lineaCompleta } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, dibujoFicha } from './comun.js';
import { confeti } from '../efectos.js';

const DIBUJOS = [
  ['🍓', 'la fresa'], ['🍎', 'la manzana'], ['🐱', 'el gato'], ['🐶', 'el perro'], ['🐰', 'el conejo'], ['🦄', 'el unicornio'],
  ['👑', 'la corona'], ['🌸', 'la flor'], ['⭐', 'la estrella'], ['🎈', 'el globo'], ['🧁', 'la magdalena'], ['🐟', 'el pez'],
  ['🦋', 'la mariposa'], ['🌈', 'el arcoíris'], ['🍪', 'la galleta'], ['🍰', 'la tarta'], ['🐸', 'la rana'], ['🍌', 'el plátano'],
  ['🐼', 'el panda'], ['🌷', 'el tulipán'], ['🚗', 'el coche'], ['🎀', 'el lazo'], ['💎', 'el diamante'], ['🐥', 'el pollito'],
];
const HASTA = { numeros: 20, numeros30: 30, numeros50: 50 };
const SEGUNDOS_AYUDA = 4;

export default {
  id: 'bingo',
  reglas: [
    "Cada jugador tiene un cartón con casillas (6, 9 o 12, como se elija) y pueden jugar hasta 6.",
    "Por turnos sale una bola del bombo: un número o un dibujo.",
    "Si está en tu cartón, se marca. La tablet marca sola las suyas.",
    "Quien completa primero una fila gana el premio de la línea y se sigue jugando.",
    "Gana quien llena antes todo el cartón: ¡bingo!",
  ],
  nombre: 'Bingo',
  icono: '🎱',
  min: 1,
  max: 6,
  maquina: true,
  opciones: [
    { id: 'bolas', icono: '🎱', valores: [
      { valor: 'numeros', icono: '🔢', etiqueta: 'Números del 1 al 20' },
      { valor: 'numeros30', icono: '🔢', etiqueta: 'Números del 1 al 30' },
      { valor: 'numeros50', icono: '🔢', etiqueta: 'Números del 1 al 50' },
      { valor: 'dibujos', icono: '🍓', etiqueta: 'Dibujos' },
    ] },
    { id: 'carton', icono: '🧩', valores: [
      { valor: 6, icono: '6', etiqueta: '6 casillas' },
      { valor: 9, icono: '9', etiqueta: '9 casillas' },
      { valor: 12, icono: '12', etiqueta: '12 casillas' },
    ] },
  ],

  async jugar(raiz, { jugadores, opciones, comun, volver, terminar, azar = Math.random }) {
    const numeros = opciones.bolas !== 'dibujos';
    const tam = [6, 9, 12].includes(Number(opciones.carton)) ? Number(opciones.carton) : 6;
    const valores = numeros ? Array.from({ length: HASTA[opciones.bolas] || 20 }, (_, i) => i + 1) : DIBUJOS.map(([e]) => e);
    const visual = (v) => crearVisual(numeros ? { tipo: 'texto', valor: v } : { tipo: 'emoji', valor: v });
    const nombre = (v) => (numeros ? nombreNumero(v) : DIBUJOS.find(([e]) => e === v)[1]);
    const cartones = cartonesBingo(jugadores.length, valores, tam, azar);
    const marcadas = jugadores.map(() => []);
    const cantadas = [];
    const marcador = crearMarcador(jugadores);
    const { zona, vivo } = pantallaJuego(raiz, { clase: `juego-bingo.cartones-${tam}${jugadores.length > 4 ? '.muchos' : ''}`, marcador, volver });
    let terminado = false;
    let hayLinea = false;
    const columnas = tam === 12 ? 4 : 3;
    let ayuda = null;

    const bola = el('span.bola-bingo', '?');
    const bombo = boton([bola], () => sacar(), { clase: 'bombo-bingo', etiqueta: 'Sacar bola' });
    const celdas = cartones.map((carton, j) => carton.map((v) => {
      const b = boton(visual(v), () => marcar(j, v, b), { clase: 'celda-bingo', etiqueta: String(v) });
      b.dataset.valor = v;
      b.style.setProperty('--color', jugadores[j].color);
      return b;
    }));
    const zonaCartones = el('div.cartones-bingo', { style: { '--n': jugadores.length, '--cols-carton': columnas } }, ...cartones.map((_, j) => {
      const c = el('div.carton-bingo', { style: { '--color': jugadores[j].color } },
        el('div.dueno-carton', dibujoFicha(jugadores[j].ficha), jugadores[j].maquina ? el('span.insignia-maquina', '🤖') : null),
        el('div.casillas-carton', ...celdas[j]));
      c.dataset.jugador = j;
      return c;
    }));
    zona.append(el('div.lado-bingo', bombo, el('div.cantadas-bingo')), zonaCartones);

    async function marcar(j, v, b, { maquina = false } = {}) {
      if (terminado || !cantadas.includes(v) || marcadas[j].includes(v) || (jugadores[j].maquina && !maquina)) return;
      marcadas[j].push(v);
      b.classList.remove('brilla');
      b.classList.add('marcada');
      sonar('acierto');
      confeti(b, { cantidad: 6 });
      if (!hayLinea && !cartonLleno(cartones[j], marcadas[j])) {
        const fila = lineaCompleta(cartones[j], marcadas[j], columnas);
        if (fila >= 0) {
          // Premio de la línea (como en el bingo de verdad): la primera fila completa. Se sigue jugando.
          hayLinea = true;
          const carton = zonaCartones.children[j];
          carton.classList.add('con-linea');
          carton.querySelector('.dueno-carton').append(el('span.premio-linea', '🏅'));
          for (let k = fila * columnas; k < (fila + 1) * columnas; k++) celdas[j][k].classList.add('en-linea');
          sonar('fin');
          confeti(carton, { cantidad: 14 });
          decir(comun.bingoLinea);
        }
      }
      if (cartonLleno(cartones[j], marcadas[j])) {
        terminado = true;
        clearTimeout(ayuda);
        const ganadores = cartones.flatMap((c, k) => (cartonLleno(c, marcadas[k]) ? [k] : []));
        ganadores.forEach((k) => zonaCartones.children[k].classList.add('bingo'));
        sonar('fin');
        await decir(comun.bingo);
        await esperar(900);
        if (vivo()) terminar({ ganadores });
      }
    }

    async function sacar() {
      if (terminado || bombo.disabled) return;
      const v = siguienteBola(valores, cantadas, azar);
      if (v === undefined) return;
      bombo.disabled = true;
      clearTimeout(ayuda);
      sonar('pop');
      bola.classList.add('girando');
      await esperar(500);
      bola.classList.remove('girando');
      cantadas.push(v);
      bola.replaceChildren(visual(v));
      bola.dataset.valor = v;
      zona.querySelector('.cantadas-bingo').prepend(el('span.cantada', visual(v)));
      await decir(nombre(v));
      bombo.disabled = false;
      if (!vivo()) return;
      // La tablet marca la suya enseguida; a las personas se les ayuda si no la ven.
      jugadores.forEach((jug, j) => {
        const k = cartones[j].indexOf(v);
        if (k >= 0 && jug.maquina) setTimeout(() => marcar(j, v, celdas[j][k], { maquina: true }), 800);
      });
      ayuda = setTimeout(() => {
        let alguna = false;
        jugadores.forEach((jug, j) => {
          const k = cartones[j].indexOf(v);
          if (k >= 0 && !jug.maquina && !marcadas[j].includes(v)) {
            celdas[j][k].classList.add('brilla');
            alguna = true;
          }
        });
        if (alguna && vivo()) decir(comun.bingoLaTienes);
      }, SEGUNDOS_AYUDA * 1000);
    }

    await decir(comun.bingoIntro);
    bombo.classList.add('latiendo');
  },
};
