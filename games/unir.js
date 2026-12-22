// Juego «unir»: une cada cosa de la izquierda con su pareja de la derecha (una letra con un dibujo que empieza por ella,
// un número con tantos objetos…). Se toca una de un lado y su pareja del otro: si es la correcta, se dibuja la línea que
// las une; si no, se aparta con calma (sin castigo). Con dos fallos seguidos, una pareja brilla (ayuda).
//
// Se configura en el JSON de la asignatura con "unir": qué se ve a la izquierda y a la derecha (como en «memoria»):
//   "unir": { "a": "texto", "b": "ejemplo.emoji" }
// Opcional, "sobra": [{ "emoji": "🌙", "palabra": "luna" }]: si el nivel pide más parejas de las que hay (solo hay 5 vocales), a la
// derecha sale además algún dibujo que no es pareja de nadie.
import { el, svg, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { sabido } from '../core/acierto.js';
import { visualDe } from './elegir.js';

// Parejas por sesión según el nivel (opciones 2 a 5): pocas al empezar.
export const PARES_POR_NIVEL = { 2: 3, 3: 4, 4: 5, 5: 6 };
const COLORES = ['#ff6fa5', '#7e8bff', '#34c38f', '#ffa534', '#b36bff', '#27b5d6'];

/** Las dos mitades de la pareja de un ítem (con un ejemplo concreto si lo usa), o null si le falta algo. */
export function parejaDe(asignatura, item, ejemplo = item.ejemplos?.[0], extra = {}) {
  const cfg = asignatura.unir;
  if (!cfg) return null;
  const e = { asignatura: asignatura.id, ...extra };
  const a = visualDe(cfg.a, item, ejemplo, e);
  const b = visualDe(cfg.b, item, ejemplo, e);
  if (!a || !b) return null;
  const decirB = cfg.b.startsWith('ejemplo') ? (ejemplo?.palabra || item.decir || item.id) : (item.decir || item.id);
  return { a, b, decirA: item.decir || item.id, decirB };
}

export default {
  id: 'unir',
  icono: '🎀',
  disponible: true,
  unicos: true,
  itemsPara: (opciones) => PARES_POR_NIVEL[opciones] ?? 4,

  itemsValidos(asignatura) {
    return asignatura.items.filter((it) => parejaDe(asignatura, it));
  },

  admite(asignatura) {
    return !!asignatura.unir && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.length >= 2 && new Set(items.map((i) => i.id)).size === items.length && items.every((it) => parejaDe(asignatura, it));
  },

  frases(asignatura) {
    const frases = [];
    for (const it of this.itemsValidos(asignatura)) {
      for (const ej of it.ejemplos?.length ? it.ejemplos : [undefined]) {
        const p = parejaDe(asignatura, it, ej);
        if (p) frases.push(p.decirA, p.decirB);
      }
    }
    frases.push(...(asignatura.unir.sobra || []).map((s) => s.palabra));
    return frases;
  },

  async jugar(ctx) {
    const { asignatura, contenedor, comun, senal } = ctx;
    const items = [...new Map(ctx.items.map((i) => [i.id, i])).values()].filter((it) => parejaDe(asignatura, it));
    if (items.length < 2) return [];
    const objeto = azar(asignatura.emojisContar || ['⭐']);
    const parejas = items.map((item, k) => {
      const ejemplo = item.ejemplos?.length ? azar(item.ejemplos) : undefined;
      return { item, color: COLORES[k % COLORES.length], ...parejaDe(asignatura, item, ejemplo, { contar: { emoji: objeto } }) };
    });

    const izquierda = el('div.unir-columna');
    const derecha = el('div.unir-columna');
    const lineas = svg('svg', { class: 'unir-lineas', 'aria-hidden': 'true' });
    const tablero = el('div.unir-tablero', izquierda, lineas, derecha);
    const pantalla = el('div.juego-unir',
      el('div.enunciado', boton('🔊', () => ctx.decir(comun.unirIntro), { clase: 'altavoz', etiqueta: 'Repetir' })),
      tablero);
    pantalla.dataset.frase = comun.unirIntro; // para las notas del modo prueba
    contenedor.replaceChildren(pantalla);

    const resultados = [];
    return new Promise((resolver) => {
      senal.addEventListener('abort', () => resolver(resultados), { once: true });
      const fallos = new Map(); // ítem -> veces que se equivocó
      let elegida = null; // { lado, par, el }
      let seguidos = 0;
      let ocupado = false;

      const hacerCarta = (par, lado) => {
        const b = el('button.unir-carta', { type: 'button', 'aria-label': lado === 'a' ? 'Izquierda' : 'Derecha' },
          crearVisual(par[lado]));
        b.dataset.par = par.item.id; // lo usa la prueba automática
        b.dataset.lado = lado;
        b.addEventListener('click', () => alPulsar(par, lado, b));
        return b;
      };
      const cartasA = parejas.map((p) => hacerCarta(p, 'a'));
      const cuantasSobran = ctx.elegido ? Math.max(0, (PARES_POR_NIVEL[ctx.opciones] ?? 0) - parejas.length) : 0;
      const sobran = barajar(asignatura.unir.sobra || []).slice(0, cuantasSobran)
        .map((s) => ({ item: { id: `sobra-${s.palabra}` }, b: { tipo: 'emoji', valor: s.emoji }, decirB: s.palabra }));
      const cartasB = barajar([...parejas, ...sobran]).map((p) => hacerCarta(p, 'b'));
      izquierda.append(...cartasA);
      derecha.append(...cartasB);

      const centro = (nodo, lado) => {
        const r = nodo.getBoundingClientRect();
        const t = tablero.getBoundingClientRect();
        return [(lado === 'a' ? r.right : r.left) - t.left, r.top + r.height / 2 - t.top];
      };
      function trazar(par) {
        const a = cartasA.find((c) => c.dataset.par === par.item.id);
        const b = cartasB.find((c) => c.dataset.par === par.item.id);
        const [x1, y1] = centro(a, 'a');
        const [x2, y2] = centro(b, 'b');
        lineas.append(svg('line', { x1, y1, x2, y2, stroke: par.color }));
      }

      async function alPulsar(par, lado, nodo) {
        if (ocupado || senal.aborted || nodo.classList.contains('unida')) return;
        ctx.sonar('toque');
        ctx.decir(lado === 'a' ? par.decirA : par.decirB, { idioma: asignatura.idioma });
        if (!elegida || elegida.lado === lado) {
          elegida?.el.classList.remove('elegida');
          elegida = { lado, par, el: nodo };
          nodo.classList.add('elegida');
          return;
        }
        const otra = elegida;
        elegida = null;
        otra.el.classList.remove('elegida');
        ocupado = true;
        if (otra.par.item.id === par.item.id) {
          seguidos = 0;
          for (const c of [nodo, otra.el]) { c.classList.add('unida'); c.style.setProperty('--c', par.color); }
          trazar(par);
          ctx.celebrar?.(nodo, { cantidad: 6 });
          ctx.sonar('acierto');
          const intentos = 1 + (fallos.get(par.item.id) || 0);
          const r = { item: par.item.id, acierto: sabido(intentos - 1, cartasB.length), intentos, confusiones: [], modo: 'unir' };
          resultados.push(r);
          ctx.alResultado(r);
          await ctx.decir(azar(comun.pareja));
          if (resultados.length === parejas.length) {
            await esperar(300, senal);
            return resolver(resultados);
          }
        } else {
          // No son pareja: se apartan con calma (nunca como un error).
          seguidos++;
          for (const id of [otra.par.item.id, par.item.id]) fallos.set(id, (fallos.get(id) || 0) + 1);
          animar(nodo, 'casi');
          animar(otra.el, 'casi');
          ctx.sonar('casi');
          await esperar(500, senal);
          if (seguidos >= 2) await ayuda();
          else ctx.decir(comun.unirCasi);
        }
        ocupado = false;
      }

      // Ayuda: una pareja que falta brilla un momento.
      async function ayuda() {
        seguidos = 0;
        const pendiente = parejas.find((p) => !cartasA.find((c) => c.dataset.par === p.item.id).classList.contains('unida'));
        if (!pendiente || senal.aborted) return;
        const dos = [...cartasA, ...cartasB].filter((c) => c.dataset.par === pendiente.item.id);
        dos.forEach((c) => c.classList.add('pista'));
        ctx.decir(comun.pista);
        await esperar(1800, senal);
        dos.forEach((c) => c.classList.remove('pista'));
      }

      ctx.decir(comun.unirIntro);
    });
  },
};
