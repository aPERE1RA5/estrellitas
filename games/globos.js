// Juego «globos»: tocar los globos que llevan lo que se pide (una letra, un número, un color, una forma).
//
// Los globos flotan suavemente por el cielo (sin prisa ni cronómetro: no se escapan). Hay tres con lo que
// se pide y otros con cosas distintas. Al tocar uno correcto, hace «pop», suelta confeti y se dice su nombre;
// al tocar uno que no es, se menea y no pasa nada (sin castigo). Tras dos fallos, los correctos laten en dorado.
//
// Se configura en el JSON de la asignatura con modos, como «elegir»:
//   "globos": { "modos": [ { "id": "letra", "decir": "¡Revienta los globos de la {decir}!", "globo": "texto" } ] }
//   - "decir": lo que se dice ({campo} del ítem); "globo": qué lleva cada globo (visual: "texto", "color",
//     "forma", "cantidad"…). Con "color", el propio globo es de ese color.
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { rellenar, leerRuta } from '../core/frases.js';
import { visualDe } from './elegir.js';

const OBJETIVOS = 3; // globos correctos en cada ronda
const COLORES = ['#ff6fa5', '#7e8bff', '#34c38f', '#ffa534', '#b36bff', '#27b5d6'];
const DISTRACTORES_POR_NIVEL = { 2: 3, 3: 4, 4: 6, 5: 8 }; // dificultad adaptativa: más globos de más cuanto mejor va

const clave = (v) => v.clave || `${v.tipo}:${v.valor}`;
const camposDe = (plantilla) => [...plantilla.matchAll(/\{([\w.]+)\}/g)].map((m) => m[1]);

/** ¿Sirve este modo para este ítem? (tiene lo que se dice y lo que lleva el globo) */
function modoValido(modo, item, asignatura) {
  if (camposDe(modo.decir).some((c) => leerRuta(item, c) == null)) return false;
  return !!visualDe(modo.globo, item, undefined, { asignatura: asignatura.id });
}

export default {
  id: 'globos',
  icono: '🎈',
  disponible: true,
  maxItems: 5,

  itemsValidos(asignatura) {
    const modos = asignatura.globos?.modos || [];
    return asignatura.items.filter((it) => modos.some((m) => modoValido(m, it, asignatura)));
  },

  admite(asignatura) {
    return this.itemsValidos(asignatura).length >= 3;
  },

  frases(asignatura) {
    const frases = [];
    for (const it of this.itemsValidos(asignatura)) {
      for (const m of asignatura.globos.modos) if (modoValido(m, it, asignatura)) frases.push(rellenar(m.decir, it));
      if (it.decir) frases.push(it.decir);
    }
    return frases;
  },

  async jugar(ctx) {
    const resultados = [];
    for (const item of ctx.items) {
      if (ctx.senal.aborted) break;
      const r = await ronda(ctx, item);
      if (!r) break;
      resultados.push(r);
      ctx.alResultado(r);
    }
    return resultados;
  },
};

/** Reparte n globos por el cielo en una cuadrícula con un poco de desorden (porcentajes). */
function posiciones(n) {
  const cols = n <= 6 ? 3 : 4;
  const filas = Math.ceil(n / cols);
  const lista = [];
  for (let k = 0; k < n; k++) {
    const c = k % cols;
    const f = Math.floor(k / cols);
    lista.push([
      ((c + 0.5) / cols) * 100 + (Math.random() - 0.5) * (60 / cols),
      ((f + 0.5) / filas) * 100 + (Math.random() - 0.5) * (50 / filas),
    ]);
  }
  return barajar(lista);
}

function ronda(ctx, item) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const extra = { asignatura: asignatura.id };
  const posibles = asignatura.globos.modos
    .filter((m) => modoValido(m, item, asignatura))
    .map((modo) => ({ modo, otros: asignatura.items.filter((o) => o.id !== item.id && modoValido(modo, o, asignatura)) }))
    .filter((x) => x.otros.length);
  if (!posibles.length) return Promise.resolve({ item: item.id, acierto: true, intentos: 0, confusiones: [], omitido: true });
  const { modo, otros } = azar(posibles);

  // Los globos: tres correctos y otros con cosas distintas (sin repetir el aspecto del correcto).
  const objetivo = visualDe(modo.globo, item, undefined, extra);
  const distintos = [];
  const vistos = new Set([clave(objetivo)]);
  for (const o of barajar(otros)) {
    const v = visualDe(modo.globo, o, undefined, extra);
    if (v && !vistos.has(clave(v))) {
      vistos.add(clave(v));
      distintos.push({ item: o, visual: v });
    }
  }
  const nDistractores = DISTRACTORES_POR_NIVEL[ctx.opciones] ?? 4;
  const distractores = Array.from({ length: Math.min(nDistractores, Math.max(distintos.length, 1) * 2) },
    (_, k) => distintos[k % distintos.length]).filter(Boolean);
  const globos = barajar([
    ...Array.from({ length: OBJETIVOS }, () => ({ item, visual: objetivo, correcto: true })),
    ...distractores.map((d) => ({ ...d, correcto: false })),
  ]);

  const frase = rellenar(modo.decir, item);
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const marcador = el('div.marcador-globos', { 'aria-hidden': 'true' }, ...Array.from({ length: OBJETIVOS }, () => el('span', {}, '☆')));
  const cielo = el('div.cielo-globos');
  const pantalla = el('div.juego-globos',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' }), marcador),
    cielo);
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let reventados = 0;
    let fallos = 0;
    const confusiones = new Set();
    senal.addEventListener('abort', () => resolver(null), { once: true });

    const sitios = posiciones(globos.length);
    const nodos = globos.map((g, k) => {
      const esColor = g.visual.tipo === 'color';
      const b = el('button.globo', { type: 'button', 'aria-label': 'Globo' },
        esColor ? null : el('span.globo-visual', crearVisual(g.visual)));
      b.style.cssText = `left:${sitios[k][0].toFixed(1)}%;top:${sitios[k][1].toFixed(1)}%;`
        + `--c:${esColor ? g.visual.valor : COLORES[k % COLORES.length]};--d:${(3.8 + Math.random() * 1.8).toFixed(1)}s;`
        + `--r:-${(Math.random() * 4).toFixed(1)}s;--dx:${Math.round((Math.random() - 0.5) * 36)}px`;
      if (g.correcto) b.dataset.objetivo = 'si'; // lo usa la prueba automática
      b.addEventListener('click', () => alTocar(g, b));
      cielo.append(b);
      return b;
    });

    function alTocar(g, b) {
      if (b.classList.contains('reventado')) return;
      if (g.correcto) {
        b.classList.add('reventado');
        setTimeout(() => b.remove(), 400);
        marcador.children[reventados].textContent = '⭐';
        reventados++;
        ctx.sonar('pop');
        ctx.celebrar?.(b, { cantidad: 6 });
        ctx.decir(item.decir, { idioma: asignatura.idioma });
        nodos.forEach((n) => n.classList.remove('pista'));
        if (reventados === OBJETIVOS) terminar();
      } else {
        fallos++;
        confusiones.add(g.item.id);
        animar(b, 'casi');
        ctx.sonar('casi');
        if (fallos >= 2) {
          nodos.filter((n) => n.dataset.objetivo && !n.classList.contains('reventado')).forEach((n) => n.classList.add('pista'));
          ctx.decir(comun.pista);
        } else {
          ctx.decir(comun.globosCasi);
        }
      }
    }

    async function terminar() {
      await esperar(350, senal);
      ctx.sonar('acierto');
      ctx.celebrar?.(cielo, { cantidad: 20 });
      await ctx.decir(azar(comun.acierto));
      await esperar(350, senal);
      resolver({ item: item.id, acierto: fallos <= 1, intentos: 1 + fallos, confusiones: [...confusiones], modo: 'globos' });
    }

    hablar();
  });
}
