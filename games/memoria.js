// Juego «memoria» de parejas: dar la vuelta a las cartas y encontrar cada pareja.
//
// Cada pareja une dos formas de ver lo mismo: una letra y su dibujo, un número y su
// cantidad, un color y algo de ese color… Al girar una carta se dice su nombre en voz alta.
// Nunca se castiga: si no son pareja, se vuelven a tapar y a seguir buscando. Si lleva varios
// fallos seguidos, se asoma una pareja un momento (ayuda). El juego dura una sesión corta:
// cada pareja encontrada cuenta como un ítem (y da estrella si la encontró sin dar muchas vueltas).
//
// Se configura en el JSON de la asignatura con "memoria": qué se ve en cada carta de la pareja
// (con los mismos nombres que los visuales de «elegir»):
//   "memoria": { "a": "texto", "b": "ejemplo.emoji" }
import { el, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { visualDe } from './elegir.js';

const MAX_PAREJAS = 6;

/** Las dos cartas de un ítem, o null si le falta algo. `ejemplo` solo si se usa «ejemplo.…». */
function cartasDe(asignatura, item, ejemplo = item.ejemplos?.[0], extra = {}) {
  const cfg = asignatura.memoria;
  if (!cfg) return null;
  const e = { asignatura: asignatura.id, ...extra };
  const a = visualDe(cfg.a, item, ejemplo, e);
  const b = visualDe(cfg.b, item, ejemplo, e);
  if (!a || !b) return null;
  return [
    { visual: a, decir: item.decir || item.id },
    { visual: b, decir: ejemplo?.palabra || item.decir || item.id },
  ];
}

export default {
  id: 'memoria',
  icono: '🃏',
  disponible: true,
  unicos: true, // cada ítem sale una sola vez (si no, habría parejas repetidas)
  maxItems: MAX_PAREJAS,

  itemsValidos(asignatura) {
    return asignatura.items.filter((it) => cartasDe(asignatura, it));
  },

  admite(asignatura) {
    return !!asignatura.memoria && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.length >= 2 && new Set(items.map((i) => i.id)).size === items.length
      && items.every((it) => cartasDe(asignatura, it));
  },

  frases(asignatura) {
    const frases = [];
    for (const it of this.itemsValidos(asignatura)) {
      for (const ej of it.ejemplos?.length ? it.ejemplos : [undefined]) {
        frases.push(...(cartasDe(asignatura, it, ej)?.map((c) => c.decir) || []));
      }
    }
    return frases;
  },

  async jugar(ctx) {
    const { asignatura, contenedor, comun, senal } = ctx;
    const items = [...new Map(ctx.items.map((i) => [i.id, i])).values()]
      .filter((it) => cartasDe(asignatura, it));
    if (items.length < 2) return [];

    const extra = { contar: { emoji: azar(asignatura.emojisContar || ['⭐']) } };
    const cartas = barajar(items.flatMap((item) => {
      const ejemplo = item.ejemplos?.length ? azar(item.ejemplos) : undefined;
      return cartasDe(asignatura, item, ejemplo, extra).map((c) => ({ ...c, item }));
    }));

    // Tablero: filas y columnas según cuántas cartas hay (en vertical, más estrecho).
    const filas = cartas.length <= 8 ? 2 : cartas.length <= 10 ? 2 : 3;
    const cols = Math.ceil(cartas.length / filas);
    const colsV = cartas.length <= 6 ? 2 : 3;
    const filasV = Math.ceil(cartas.length / colsV);
    const tablero = el('div.tablero');
    tablero.style.setProperty('--cols', cols);
    tablero.style.setProperty('--filas', filas);
    tablero.style.setProperty('--cols-v', colsV);
    tablero.style.setProperty('--filas-v', filasV);
    const pantalla = el('div.juego-memoria', tablero);
    pantalla.dataset.frase = comun.memoriaIntro; // para las notas del modo prueba
    contenedor.replaceChildren(pantalla);

    const resultados = [];
    return new Promise((resolver) => {
      const fallos = new Map(); // ítem -> veces que una carta suya no era pareja
      let abiertas = [];
      let bloqueado = false;
      let seguidos = 0; // fallos seguidos (para la ayuda)
      let avisos = 0;
      senal.addEventListener('abort', () => resolver(resultados), { once: true });

      const voltear = (carta, arriba) => carta.el.classList.toggle('volteada', arriba);

      for (const carta of cartas) {
        carta.el = el('button.carta', { type: 'button', 'aria-label': 'Carta' },
          el('span.carta-interior',
            el('span.cara.dorso', { 'aria-hidden': 'true' }, '⭐'),
            el('span.cara.frente', crearVisual(carta.visual))));
        carta.el.dataset.par = carta.item.id; // lo usa la prueba automática
        carta.el.classList.add('rebota');
        carta.el.style.setProperty('--i', tablero.childElementCount);
        carta.el.addEventListener('click', () => alPulsar(carta));
        tablero.append(carta.el);
      }

      async function alPulsar(carta) {
        if (bloqueado || senal.aborted || carta.hecha || abiertas.includes(carta)) return;
        voltear(carta, true);
        ctx.sonar('toque');
        abiertas.push(carta);
        ctx.decir(carta.decir, { idioma: asignatura.idioma });
        if (abiertas.length < 2) return;

        bloqueado = true;
        const [a, b] = abiertas;
        abiertas = [];
        if (a.item.id === b.item.id) {
          seguidos = 0;
          a.hecha = b.hecha = true;
          a.el.classList.add('pareja');
          b.el.classList.add('pareja');
          ctx.celebrar?.(a.el, { cantidad: 6 });
          ctx.celebrar?.(b.el, { cantidad: 6 });
          await esperar(500, senal);
          ctx.sonar('acierto');
          const intentos = 1 + (fallos.get(a.item.id) || 0);
          const r = { item: a.item.id, acierto: intentos <= 2, intentos, confusiones: [], modo: 'memoria' };
          resultados.push(r);
          ctx.alResultado(r);
          await ctx.decir(azar(comun.pareja));
          if (resultados.length === items.length) {
            await esperar(300, senal);
            return resolver(resultados);
          }
        } else {
          // No son pareja: se vuelven a tapar con calma (nunca como un error).
          seguidos++;
          for (const c of [a, b]) fallos.set(c.item.id, (fallos.get(c.item.id) || 0) + 1);
          ctx.sonar('casi');
          await esperar(1300, senal);
          voltear(a, false);
          voltear(b, false);
          if (avisos++ % 3 === 0) ctx.decir(comun.memoriaCasi);
          if (seguidos >= 3) await ayuda();
        }
        bloqueado = false;
      }

      // Ayuda: se asoma una pareja que aún no se ha encontrado.
      async function ayuda() {
        seguidos = 0;
        const pendientes = items.filter((it) => !cartas.find((c) => c.item.id === it.id && c.hecha));
        if (!pendientes.length || senal.aborted) return;
        const elegida = azar(pendientes).id;
        const par = cartas.filter((c) => c.item.id === elegida);
        for (const c of par) {
          voltear(c, true);
          animar(c.el, 'asoma');
        }
        await esperar(1600, senal);
        par.forEach((c) => voltear(c, false));
        await esperar(350, senal);
      }

      ctx.decir(comun.memoriaIntro);
    });
  },
};
